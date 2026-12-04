import type { NewWord } from "@/db/schema";
import { db } from "@/db";
import { words } from "@/db/schema";
import {
  lookupEnglish,
  randomEnglishWords,
  relatedWords,
  sleep,
  translateToBengali,
  wordFrequency,
} from "@/lib/dictionary";
import { classifyCategory, levelFromFrequency } from "@/lib/taxonomy";
import { slugify } from "@/lib/slug";

export type HarvestReport = {
  rows: NewWord[];
  examined: number;
  rejected: string[];
};

const EXAMPLE_TEMPLATE = (word: string) =>
  `Today I learned the word "${word}" and used it in a sentence.`;

/** MyMemory occasionally drops a single request; one retry fixes it. */
async function translate(text: string): Promise<string | null> {
  const first = await translateToBengali(text);
  if (first) return first;
  await sleep(400);
  return translateToBengali(text);
}

/** A headword gloss must be a compact Bengali meaning, not a stray phrase. */
function cleanHeadword(text: string): string | null {
  const trimmed = text.trim().replace(/[.,;:!?"'…।]+$/g, "").trim();
  if (!trimmed || !/[\u0980-\u09FF]/.test(trimmed)) return null;
  if (/[A-Za-z0-9]/.test(trimmed)) return null; // leaked English or technical tokens
  if (trimmed.length > 24) return null;
  if (trimmed.split(/\s+/).length > 3) return null;
  return trimmed;
}

async function headwordInBengali(word: string): Promise<string | null> {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const raw = await translateToBengali(word);
    const cleaned = raw ? cleanHeadword(raw) : null;
    if (cleaned) return cleaned;
    await sleep(350);
  }
  return null;
}

/**
 * Builds brand new dictionary rows entirely from live APIs:
 *
 *   random English word → Datamuse related words + corpus frequency
 *                      → Free Dictionary definition / example / IPA
 *                      → MyMemory English→Bengali translation
 *
 * Candidates come in semantic clusters (words related to one seed), so they
 * are dealt round-robin — that way the dictionary does not fill up with
 * twelve synonyms of a single idea. Only words attested as common usage
 * (≥1 occurrence per million) survive, and every Bengali gloss must be new.
 */
export async function harvestWords(
  wanted: number,
  isTaken: (word: string) => boolean,
): Promise<HarvestReport> {
  const rejected: string[] = [];
  const rows: NewWord[] = [];
  const seen = new Set<string>();
  const frequencies = new Map<string, number>();
  const clusters: { seed: string; members: string[] }[] = [];

  const pushCandidate = (cluster: { seed: string; members: string[] }, word: string, freq: number) => {
    const clean = word.trim().toLowerCase();
    if (!/^[a-z]{4,14}$/.test(clean)) return;
    if (seen.has(clean) || freq < 1) return;
    seen.add(clean);
    frequencies.set(clean, freq);
    cluster.members.push(clean);
  };

  const seeds = await randomEnglishWords(Math.max(wanted, 12));
  if (seeds.length === 0) return { rows, examined: 0, rejected: ["word source unreachable"] };

  // One cluster per seed: words that share a meaning with it.
  for (const seed of seeds.slice(0, 14)) {
    const cluster = { seed: seed.word, members: [] as string[] };
    const related = await relatedWords(seed.word);
    for (const item of related) pushCandidate(cluster, item.word, item.freq);
    if (cluster.members.length > 0) clusters.push(cluster);
    await sleep(70);
  }

  // Seeds that real usage proves to be common words get a cluster of their own.
  for (const seed of seeds.slice(0, 24)) {
    if (seen.has(seed.word)) continue;
    const freq = seed.freq ?? (await wordFrequency(seed.word));
    await sleep(60);
    if (freq === null || freq < 3) continue;
    const cluster = { seed: seed.word, members: [] as string[] };
    pushCandidate(cluster, seed.word, freq);
    if (cluster.members.length > 0) clusters.push(cluster);
  }

  for (const cluster of clusters) {
    cluster.members.sort((a, b) => (frequencies.get(b) ?? 0) - (frequencies.get(a) ?? 0));
  }

  // Round-robin across clusters so one thesaurus family cannot dominate.
  const ordered: string[] = [];
  let progress = true;
  while (progress && ordered.length < wanted * 10) {
    progress = false;
    for (const cluster of clusters) {
      const next = cluster.members.shift();
      if (!next) continue;
      ordered.push(next);
      progress = true;
      if (ordered.length >= wanted * 10) break;
    }
  }

  // Glosses already used in the dictionary must not be repeated.
  const existing = await db.select({ bengali: words.bengali }).from(words).limit(400);
  const usedGlosses = new Set(existing.map((row) => row.bengali.trim()));

  let examined = 0;
  for (const candidate of ordered) {
    if (rows.length >= wanted) break;
    if (isTaken(candidate)) {
      rejected.push(candidate);
      continue;
    }
    examined += 1;

    const entry = await lookupEnglish(candidate);
    if (!entry) {
      rejected.push(candidate);
      continue;
    }

    const freq = frequencies.get(entry.word) ?? (await wordFrequency(entry.word)) ?? null;
    if (freq === null || freq < 1) {
      rejected.push(entry.word);
      continue;
    }

    const example = entry.example ?? EXAMPLE_TEMPLATE(entry.word);
    const [headBn, meaningBn, exampleBn] = await Promise.all([
      headwordInBengali(entry.word),
      translate(entry.definition),
      translate(example),
    ]);

    if (!headBn || !meaningBn || !exampleBn) {
      rejected.push(entry.word);
      continue;
    }
    if (usedGlosses.has(headBn)) {
      rejected.push(entry.word);
      continue;
    }
    usedGlosses.add(headBn);

    rows.push({
      slug: slugify(entry.word),
      english: entry.word,
      bengali: headBn,
      pronunciation: entry.phonetic || entry.word,
      partOfSpeech: entry.partOfSpeech,
      meaningBn,
      definitionEn: entry.definition,
      exampleEn: example,
      exampleBn,
      exampleGloss: example,
      category: classifyCategory({
        headword: entry.word,
        definition: entry.definition,
        synonyms: entry.synonyms,
        bengali: headBn,
        meaningBn,
      }),
      level: levelFromFrequency(freq),
      synonyms: entry.synonyms.join(", "),
      source: "api",
      frequency: freq,
      fetchedAt: new Date(),
    });

    await sleep(120);
  }

  return { rows, examined, rejected };
}
