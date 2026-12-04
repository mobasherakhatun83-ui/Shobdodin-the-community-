/**
 * Live word sources. Nothing in this file is a stored vocabulary list —
 * every word is fetched at runtime from public APIs:
 *
 *   1. random-word-api.herokuapp.com  → candidate English words
 *   2. api.datamuse.com               → related words + corpus frequency
 *   3. api.dictionaryapi.dev          → part of speech, definition, example, IPA
 *   4. api.mymemory.translated.net    → English → Bengali translation
 */

const TIMEOUT_MS = 12_000;
const GAP_MS = 140;

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchJson<T>(url: string): Promise<T | null> {
  try {
    const res = await fetch(url, {
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: { accept: "application/json" },
      cache: "no-store",
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

/* ── 1. candidate words ─────────────────────────────────────── */

export type Seed = { word: string; freq: number | null };

/**
 * Gathers candidate words from three independent public sources, cheapest and
 * most reliable first:
 *
 *   1. Datamuse — common English words starting with a random letter, each
 *      returned with its corpus frequency
 *   2. random-word-api — purely random words
 *   3. Wiktionary random article titles (last resort)
 */
export async function randomEnglishWords(count: number): Promise<Seed[]> {
  const seen = new Set<string>();
  const seeds: Seed[] = [];
  const push = (word: string, freq: number | null = null) => {
    const clean = String(word).toLowerCase().trim();
    if (!/^[a-z]{4,14}$/.test(clean) || seen.has(clean)) return;
    seen.add(clean);
    seeds.push({ word: clean, freq });
  };

  // 1. Datamuse spelling matches with frequency — no key, very reliable.
  const alphabet = "abcdefghijklmnopqrstuvwxyz".split("");
  const picks = [...alphabet].sort(() => Math.random() - 0.5).slice(0, 6);
  for (const letter of picks) {
    const rows = await fetchJson<{ word: string; tags?: string[] }[]>(
      `https://api.datamuse.com/words?sp=${letter}*&md=f&max=25`,
    );
    for (const row of rows ?? []) {
      const freq = frequencyFromTags(row.tags);
      if (freq !== null && freq >= 1) push(row.word, freq);
    }
    if (seeds.length >= count * 3) break;
    await sleep(60);
  }

  // 2. Random words, when that service is awake.
  const primary = await fetchJson<string[]>(
    `https://random-word-api.herokuapp.com/word?number=${Math.min(50, count * 4)}`,
  );
  if (Array.isArray(primary)) primary.forEach((word) => push(word));

  // 3. Wiktionary, if we are still short.
  if (seeds.length < count) {
    const fallback = await fetchJson<{
      query?: { random?: { title?: string }[] };
    }>(
      "https://en.wiktionary.org/w/api.php?action=query&list=random&rnnamespace=0&rnlimit=30&format=json&origin=*",
    );
    for (const item of fallback?.query?.random ?? []) push(item?.title ?? "");
  }

  // Shuffle so the same popular words are not always first in line.
  for (let i = seeds.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [seeds[i], seeds[j]] = [seeds[j], seeds[i]];
  }
  return seeds.slice(0, Math.max(count * 4, 40));
}

/* ── 2. frequency + related vocabulary ──────────────────────── */

function frequencyFromTags(tags: string[] | undefined): number | null {
  const tag = (tags ?? []).find((t) => t.startsWith("f:"));
  if (!tag) return null;
  const value = Number(tag.slice(2));
  return Number.isFinite(value) ? value : null;
}

export async function wordFrequency(word: string): Promise<number | null> {
  const rows = await fetchJson<{ word: string; tags?: string[] }[]>(
    `https://api.datamuse.com/words?sp=${encodeURIComponent(word)}&md=f&max=3`,
  );
  const exact = (rows ?? []).find((row) => row.word.toLowerCase() === word.toLowerCase());
  return frequencyFromTags(exact?.tags);
}

export async function relatedWords(seed: string): Promise<{ word: string; freq: number }[]> {
  const rows = await fetchJson<{ word: string; tags?: string[] }[]>(
    `https://api.datamuse.com/words?ml=${encodeURIComponent(seed)}&md=f&max=15`,
  );
  return (rows ?? [])
    .map((row) => ({ word: String(row.word).toLowerCase(), freq: frequencyFromTags(row.tags) ?? 0 }))
    .filter((row) => /^[a-z]{4,14}$/.test(row.word));
}

/* ── 3. dictionary lookup ───────────────────────────────────── */

export type DictionaryEntry = {
  word: string;
  phonetic: string;
  partOfSpeech: string;
  definition: string;
  example: string | null;
  synonyms: string[];
};

const PREFERRED_POS = ["noun", "verb", "adjective", "adverb"];

function cleanIpa(value: string | undefined): string {
  if (!value) return "";
  return value.replace(/^\/|\/$/g, "").trim();
}

export async function lookupEnglish(word: string): Promise<DictionaryEntry | null> {
  const data = await fetchJson<
    {
      word: string;
      phonetic?: string;
      phonetics?: { text?: string }[];
      meanings?: {
        partOfSpeech?: string;
        definitions?: {
          definition?: string;
          example?: string;
          synonyms?: string[];
        }[];
      }[];
    }[]
  >(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`);

  const entry = Array.isArray(data) ? data[0] : null;
  if (!entry?.meanings?.length) return null;

  const phonetic =
    cleanIpa(entry.phonetic) ||
    cleanIpa(entry.phonetics?.find((p) => p.text)?.text) ||
    "";

  const candidates: DictionaryEntry[] = [];
  for (const meaning of entry.meanings) {
    for (const definition of meaning.definitions ?? []) {
      const text = (definition.definition ?? "").trim();
      if (text.length < 12 || text.length > 260) continue;
      candidates.push({
        word: String(entry.word ?? word).toLowerCase(),
        phonetic,
        partOfSpeech: meaning.partOfSpeech ?? "word",
        definition: text,
        example: definition.example?.trim() || null,
        synonyms: (definition.synonyms ?? []).slice(0, 4),
      });
    }
  }
  if (candidates.length === 0) return null;

  const rank = (entry: DictionaryEntry) => {
    const posIndex = PREFERRED_POS.indexOf(entry.partOfSpeech);
    const posScore = posIndex === -1 ? 2 : posIndex;
    const lengthScore = entry.definition.length > 200 ? 1 : 0;
    const exampleScore = entry.example ? 0 : 1;
    return posScore * 10 + lengthScore * 2 + exampleScore;
  };
  candidates.sort((a, b) => rank(a) - rank(b));
  return candidates[0];
}

/* ── 4. English → Bengali ───────────────────────────────────── */

const BENGALI = /[\u0980-\u09FF]/;

export async function translateToBengali(text: string): Promise<string | null> {
  const query = text.trim().slice(0, 480);
  if (!query) return null;

  const data = await fetchJson<{
    responseData?: { translatedText?: string };
    responseStatus?: number;
    quotaFinished?: boolean;
  }>(
    `https://api.mymemory.translated.net/get?q=${encodeURIComponent(query)}&langpair=${encodeURIComponent(
      "en|bn",
    )}`,
  );
  if (!data || data.quotaFinished) return null;

  const translated = (data.responseData?.translatedText ?? "").trim();
  if (!translated) return null;
  if (!BENGALI.test(translated)) return null;
  return translated.replace(/\s+/g, " ");
}

export async function translateBatch(texts: (string | null)[]): Promise<(string | null)[]> {
  const out: (string | null)[] = [];
  for (const text of texts) {
    out.push(text ? await translateToBengali(text) : null);
    await sleep(GAP_MS);
  }
  return out;
}
