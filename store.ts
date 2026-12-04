import { and, asc, count, desc, eq, ilike, or, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  dailyWords,
  favorites,
  quizAnswers,
  suggestions,
  words,
  type Word,
} from "@/db/schema";
import { harvestWords } from "@/lib/harvest";
import { slugify } from "@/lib/slug";

const DAILY_LOCK_KEY = 918_273_645;

/** Keep more words than one full rotation so the daily pick never repeats early. */
const TARGET_DICTIONARY_SIZE = 36;
const HARVEST_BATCH = 10;

export type HarvestOutcome = { added: number; examined: number; skipped: number };

/**
 * Pulls brand new words straight from the live APIs
 * (random word → Datamuse → Free Dictionary → MyMemory translation).
 */
export async function fetchFromApis(wanted = HARVEST_BATCH): Promise<HarvestOutcome> {
  const existing = await db.select({ english: words.english }).from(words);
  const taken = new Set(existing.map((row) => row.english.toLowerCase()));

  const report = await harvestWords(wanted, (word) => taken.has(word));
  if (report.rows.length > 0) {
    await db
      .insert(words)
      .values(report.rows)
      .onConflictDoNothing({ target: words.slug });
  }

  return {
    added: report.rows.length,
    examined: report.examined,
    skipped: report.rejected.length,
  };
}

let coldPromise: Promise<void> | null = null;
let backgroundHarvest: Promise<void> | null = null;

function startBatch(size: number, slot: "cold" | "background"): Promise<void> {
  const run: Promise<void> = fetchFromApis(size)
    .then(() => undefined)
    .catch(() => undefined)
    .finally(() => {
      if (slot === "cold") coldPromise = null;
      else backgroundHarvest = null;
    });
  if (slot === "cold") coldPromise = run;
  else backgroundHarvest = run;
  return run;
}

/**
 * Runs before every read. If the dictionary is running low it harvests a
 * fresh batch from the APIs so the app never falls back on a stored list.
 *
 * An empty dictionary blocks just long enough to render one word; otherwise
 * the top-up happens in the background so page loads stay instant.
 */
export async function ensureDictionaryReady(): Promise<void> {
  const [row] = await db.select({ total: count() }).from(words);
  const total = Number(row?.total ?? 0);
  if (total >= TARGET_DICTIONARY_SIZE) return;

  if (total === 0) {
    if (!coldPromise) return startBatch(4, "cold");
    return coldPromise;
  }

  if (!backgroundHarvest) startBatch(HARVEST_BATCH, "background");
}

const wordColumns = {
  id: words.id,
  slug: words.slug,
  english: words.english,
  bengali: words.bengali,
  pronunciation: words.pronunciation,
  partOfSpeech: words.partOfSpeech,
  meaningBn: words.meaningBn,
  definitionEn: words.definitionEn,
  exampleEn: words.exampleEn,
  exampleBn: words.exampleBn,
  exampleGloss: words.exampleGloss,
  category: words.category,
  level: words.level,
  synonyms: words.synonyms,
  source: words.source,
  frequency: words.frequency,
  fetchedAt: words.fetchedAt,
  createdAt: words.createdAt,
};

export type DailyEntry = { forDate: string; word: Word };

/**
 * Returns the word published for `dateKey`, publishing a new one if needed.
 * The least-recently used word wins, so the dictionary rotates evenly.
 */
export async function getOrCreateDailyWord(dateKey: string): Promise<Word> {
  await ensureDictionaryReady();

  const existing = await db
    .select(wordColumns)
    .from(dailyWords)
    .innerJoin(words, eq(words.id, dailyWords.wordId))
    .where(eq(dailyWords.forDate, dateKey))
    .limit(1);

  if (existing[0]) return existing[0];

  return db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(${DAILY_LOCK_KEY})`);

    const already = await tx
      .select(wordColumns)
      .from(dailyWords)
      .innerJoin(words, eq(words.id, dailyWords.wordId))
      .where(eq(dailyWords.forDate, dateKey))
      .limit(1);
    if (already[0]) return already[0];

    const usage = await tx
      .select({ wordId: dailyWords.wordId, used: count() })
      .from(dailyWords)
      .groupBy(dailyWords.wordId);
    const usedMap = new Map(usage.map((u) => [u.wordId, Number(u.used)]));

    const all = await tx.select({ id: words.id }).from(words).orderBy(asc(words.id));
    if (all.length === 0) throw new Error("Dictionary is empty");

    let best = all[0];
    let bestUsed = usedMap.get(all[0].id) ?? 0;
    for (const candidate of all) {
      const used = usedMap.get(candidate.id) ?? 0;
      if (used < bestUsed) {
        best = candidate;
        bestUsed = used;
      }
    }

    await tx.insert(dailyWords).values({ forDate: dateKey, wordId: best.id }).onConflictDoNothing();

    const [published] = await tx.select(wordColumns).from(words).where(eq(words.id, best.id)).limit(1);
    if (!published) throw new Error("Failed to publish today's word");
    return published;
  });
}

export async function getWordBySlug(slug: string): Promise<Word | null> {
  await ensureDictionaryReady();
  const [row] = await db.select(wordColumns).from(words).where(eq(words.slug, slug)).limit(1);
  return row ?? null;
}

export type ListArgs = {
  q?: string;
  category?: string;
  level?: string;
  page?: number;
  perPage?: number;
};

export async function listWords({ q, category, level, page = 1, perPage = 24 }: ListArgs) {
  await ensureDictionaryReady();
  const filters = [];
  if (q && q.trim()) {
    const like = `%${q.trim()}%`;
    filters.push(or(ilike(words.english, like), ilike(words.bengali, like), ilike(words.meaningBn, like)));
  }
  if (category && category !== "all") filters.push(eq(words.category, category));
  if (level && level !== "all") filters.push(eq(words.level, level));
  const where = filters.length ? and(...filters) : undefined;

  const [totalRow] = await db.select({ total: count() }).from(words).where(where);
  const total = Number(totalRow?.total ?? 0);
  const rows = await db
    .select(wordColumns)
    .from(words)
    .where(where)
    .orderBy(asc(words.english))
    .limit(perPage)
    .offset(Math.max(0, (page - 1)) * perPage);

  return { rows, total, page, perPage, pages: Math.max(1, Math.ceil(total / perPage)) };
}

export async function listCategories(): Promise<string[]> {
  const rows = await db
    .selectDistinct({ category: words.category })
    .from(words)
    .orderBy(asc(words.category));
  return rows.map((row) => row.category);
}

export async function getRecentDaily(limit = 8): Promise<DailyEntry[]> {
  await ensureDictionaryReady();
  const rows = await db
    .select({ forDate: dailyWords.forDate, ...wordColumns })
    .from(dailyWords)
    .innerJoin(words, eq(words.id, dailyWords.wordId))
    .orderBy(desc(dailyWords.forDate))
    .limit(limit);
  return rows.map((r) => ({ forDate: String(r.forDate), word: r as Word }));
}

export async function getUpcomingCount(): Promise<number> {
  await ensureDictionaryReady();
  const [row] = await db.select({ total: count() }).from(words);
  return Number(row?.total ?? 0);
}

export async function getStats() {
  await ensureDictionaryReady();
  const [wordsRow] = await db.select({ total: count() }).from(words);
  const [daysRow] = await db.select({ total: count() }).from(dailyWords);
  const [suggestionRow] = await db
    .select({ total: count() })
    .from(suggestions)
    .where(eq(suggestions.status, "pending"));
  const [correctRow] = await db
    .select({ total: count() })
    .from(quizAnswers)
    .where(eq(quizAnswers.correct, true));
  return {
    words: Number(wordsRow?.total ?? 0),
    days: Number(daysRow?.total ?? 0),
    pendingSuggestions: Number(suggestionRow?.total ?? 0),
    correctAnswers: Number(correctRow?.total ?? 0),
  };
}

export async function listFavorites(visitorId: string | null): Promise<Word[]> {
  if (!visitorId) return [];
  await ensureDictionaryReady();
  const rows = await db
    .select(wordColumns)
    .from(favorites)
    .innerJoin(words, eq(words.id, favorites.wordId))
    .where(eq(favorites.visitorId, visitorId))
    .orderBy(desc(favorites.createdAt));
  return rows as Word[];
}

export async function toggleFavorite(visitorId: string, wordId: number) {
  await ensureDictionaryReady();
  const [existing] = await db
    .select({ id: favorites.id })
    .from(favorites)
    .where(and(eq(favorites.visitorId, visitorId), eq(favorites.wordId, wordId)))
    .limit(1);

  if (existing) {
    await db.delete(favorites).where(eq(favorites.id, existing.id));
    return { saved: false };
  }
  await db.insert(favorites).values({ visitorId, wordId }).onConflictDoNothing();
  return { saved: true };
}

export async function listSuggestions() {
  await ensureDictionaryReady();
  return db.select().from(suggestions).orderBy(desc(suggestions.createdAt)).limit(60);
}

export async function createSuggestion(input: {
  name: string;
  english: string;
  bengali: string;
  meaningBn: string;
  note: string;
}) {
  const [row] = await db.insert(suggestions).values(input).returning();
  return row;
}

export async function approveSuggestion(id: number) {
  const [row] = await db.select().from(suggestions).where(eq(suggestions.id, id)).limit(1);
  if (!row) return null;
  if (row.status === "approved") return row;

  const slug = `${slugify(row.english)}-${row.id}`;
  await db
    .insert(words)
    .values({
      slug,
      english: row.english,
      bengali: row.bengali,
      pronunciation: slugify(row.english),
      partOfSpeech: "noun",
      meaningBn: row.meaningBn || `${row.english} শব্দের বাংলা অর্থ ${row.bengali}।`,
      definitionEn: `Community submitted meaning for "${row.english}".`,
      exampleEn: `Try to use "${row.english}" in a sentence today.`,
      exampleBn: `আজ "${row.bengali}" শব্দটি একটি বাক্যে ব্যবহার করে দেখো।`,
      exampleGloss: "Try to use the word in a sentence today.",
      category: "দৈনন্দিন",
      level: "মধ্যম",
      synonyms: "",
    })
    .onConflictDoNothing({ target: words.slug });

  const [updated] = await db
    .update(suggestions)
    .set({ status: "approved" })
    .where(eq(suggestions.id, id))
    .returning();
  return updated;
}

export async function createWord(input: {
  english: string;
  bengali: string;
  pronunciation: string;
  partOfSpeech: string;
  meaningBn: string;
  definitionEn: string;
  exampleEn: string;
  exampleBn: string;
  exampleGloss: string;
  category: string;
  level: string;
  synonyms: string;
}) {
  const slug = slugify(input.english) || `word-${Date.now()}`;
  const [row] = await db
    .insert(words)
    .values({ ...input, slug })
    .onConflictDoNothing({ target: words.slug })
    .returning();
  return row ?? null;
}

export type QuizQuestion = {
  wordId: number;
  prompt: string;
  meaningBn: string;
  options: string[];
  answer: number;
};

/** Build a multiple-choice quiz: English word → pick the Bengali meaning. */
export async function buildQuiz(size = 8): Promise<QuizQuestion[]> {
  await ensureDictionaryReady();
  const pool = await db
    .select({
      id: words.id,
      english: words.english,
      bengali: words.bengali,
      meaningBn: words.meaningBn,
    })
    .from(words)
    .orderBy(sql`random()`)
    .limit(Math.max(size, 1) * 6);

  if (pool.length < 4) return [];

  const questions: QuizQuestion[] = [];
  for (const item of pool) {
    if (questions.length >= size) break;
    const distractors = pool
      .filter((p) => p.id !== item.id && p.bengali !== item.bengali)
      .slice(0, 12)
      .map((p) => p.bengali);
    const picked = distractors.slice(0, 3);
    if (picked.length < 3) continue;
    const options = [item.bengali, ...picked];
    for (let i = options.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [options[i], options[j]] = [options[j], options[i]];
    }
    questions.push({
      wordId: item.id,
      prompt: item.english,
      meaningBn: item.meaningBn,
      options,
      answer: options.indexOf(item.bengali),
    });
  }
  return questions;
}

export async function recordQuiz(
  visitorId: string,
  results: { wordId: number; correct: boolean }[],
) {
  const rows = results.filter((r) => Number.isFinite(r.wordId)).slice(0, 40);
  if (rows.length === 0) return { saved: 0 };
  await db.insert(quizAnswers).values(
    rows.map((r) => ({ visitorId, wordId: r.wordId, correct: Boolean(r.correct) })),
  );
  const correct = rows.filter((r) => r.correct).length;
  return { saved: rows.length, correct };
}
