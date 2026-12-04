import {
  boolean,
  date,
  doublePrecision,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
  unique,
  varchar,
} from "drizzle-orm/pg-core";

/**
 * The dictionary. Each row is one English word with its Bengali meaning,
 * pronunciation guide and example sentences.
 */
export const words = pgTable("words", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 140 }).notNull().unique(),
  english: varchar("english", { length: 140 }).notNull(),
  bengali: varchar("bengali", { length: 200 }).notNull(),
  pronunciation: varchar("pronunciation", { length: 200 }).notNull(),
  partOfSpeech: varchar("part_of_speech", { length: 40 }).notNull(),
  meaningBn: text("meaning_bn").notNull(),
  definitionEn: text("definition_en").notNull(),
  exampleEn: text("example_en").notNull(),
  exampleBn: text("example_bn").notNull(),
  exampleGloss: text("example_gloss").notNull(),
  category: varchar("category", { length: 60 }).notNull(),
  level: varchar("level", { length: 20 }).notNull(),
  synonyms: text("synonyms").notNull().default(""),
  /** "api" = pulled live from dictionary/translation APIs, "manual" = typed in by a curator */
  source: varchar("source", { length: 20 }).notNull().default("manual"),
  /** corpus frequency per million, used to pick the level */
  frequency: doublePrecision("frequency"),
  fetchedAt: timestamp("fetched_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/**
 * Which word was published on which day (Asia/Dhaka). One row per day.
 */
export const dailyWords = pgTable("daily_words", {
  id: serial("id").primaryKey(),
  forDate: date("for_date").notNull().unique(),
  wordId: integer("word_id")
    .notNull()
    .references(() => words.id, { onDelete: "cascade" }),
  publishedAt: timestamp("published_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Words a visitor saved (cookie based, no login needed). */
export const favorites = pgTable(
  "favorites",
  {
    id: serial("id").primaryKey(),
    visitorId: varchar("visitor_id", { length: 64 }).notNull(),
    wordId: integer("word_id")
      .notNull()
      .references(() => words.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [unique("favorites_visitor_word_key").on(table.visitorId, table.wordId)],
);

/** Community submitted words waiting for a curator. */
export const suggestions = pgTable("word_suggestions", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 80 }).notNull(),
  english: varchar("english", { length: 140 }).notNull(),
  bengali: varchar("bengali", { length: 200 }).notNull(),
  meaningBn: text("meaning_bn").notNull().default(""),
  note: text("note").notNull().default(""),
  status: varchar("status", { length: 20 }).notNull().default("pending"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Quiz answer log, used for the "learned words" counter. */
export const quizAnswers = pgTable("quiz_answers", {
  id: serial("id").primaryKey(),
  visitorId: varchar("visitor_id", { length: 64 }).notNull(),
  wordId: integer("word_id")
    .notNull()
    .references(() => words.id, { onDelete: "cascade" }),
  correct: boolean("correct").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Word = typeof words.$inferSelect;
export type NewWord = typeof words.$inferInsert;
export type Suggestion = typeof suggestions.$inferSelect;
