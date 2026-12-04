import Link from "next/link";
import Countdown from "@/components/Countdown";
import WordActions from "@/components/WordActions";
import WordCard, { LevelBadge } from "@/components/WordCard";
import { getOrCreateDailyWord, getRecentDaily, getStats, listFavorites } from "@/lib/store";
import { getVisitorId } from "@/lib/visitor";
import {
  formatBengaliDateLong,
  formatBengaliDateShort,
  formatBengaliEra,
  todayInDhaka,
  toBengaliDigits,
} from "@/lib/date";

export const dynamic = "force-dynamic";

const STEPS = [
  {
    title: "পড়ুন",
    body: "শব্দটি, তার বাংলা অর্থ আর উচ্চারণ এক নজরে। প্রতিটি শব্দে থাকে বাংলা উদাহরণ বাক্যও।",
  },
  {
    title: "ব্যবহার করুন",
    body: "উদাহরণ বাক্যটি নিজের ভাষায় বলে দেখুন — মনে রাখার সবচেয়ে সহজ পথ।",
  },
  {
    title: "পরীক্ষা করুন",
    body: "দিনের শেষে দ্রুত কুইজ খেলুন; সঠিক উত্তর আপনার শেখার হিসাবে জমা থাকে।",
  },
];

export default async function HomePage() {
  const dateKey = todayInDhaka();
  const word = await getOrCreateDailyWord(dateKey);
  const [recent, stats, visitorId] = await Promise.all([
    getRecentDaily(9),
    getStats(),
    getVisitorId(),
  ]);
  const savedWords = await listFavorites(visitorId);
  const savedIds = new Set(savedWords.map((w) => w.id));
  const past = recent.filter((entry) => entry.forDate !== dateKey).slice(0, 6);
  const synonyms = word.synonyms
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <div className="flex flex-col gap-12">
      <section className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <article
          className="card-tilt pattern-river relative overflow-hidden p-6 sm:p-9"
          style={{
            backgroundImage:
              "linear-gradient(165deg, rgba(255,253,248,0.88), rgba(243,233,215,0.85)), url('/images/alpona.png')",
            backgroundSize: "cover, 46% auto",
            backgroundPosition: "center, right -6% bottom -10%",
            backgroundRepeat: "no-repeat, no-repeat",
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="bn text-xs uppercase tracking-[0.16em] text-vermilion">
                আজকের শব্দ · {formatBengaliDateLong(dateKey)}
              </p>
              <p className="bn mt-1 text-xs text-ink-soft">{formatBengaliEra(dateKey)}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <span className="chip">{word.category}</span>
              <LevelBadge level={word.level} />
              <span className="chip" title="শব্দটি লাইভ dictionary API থেকে নেওয়া">
                ⚙ {word.source === "api" ? "live API" : "সম্পাদক"}
              </span>
            </div>
          </div>

          <div className="mt-7">
            <p className="word-mark text-[clamp(2.4rem,7vw,4.25rem)] font-bold leading-[1.05] tracking-tight text-ink">
              {word.english}
            </p>
            <div className="bn mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-ink-soft">
              <span className="chip">উচ্চারণ · {word.pronunciation}</span>
              <span>{word.partOfSpeech}</span>
            </div>
          </div>

          <div className="mt-7 rounded-3xl border border-bottle/25 bg-bottle/8 p-5 sm:p-6">
            <p className="bn text-[11px] uppercase tracking-[0.16em] text-bottle-deep/70">
              বাংলা অর্থ
            </p>
            <p className="bn word-mark mt-2 text-[clamp(2rem,6vw,3.25rem)] font-bold leading-tight text-bottle-deep">
              {word.bengali}
            </p>
            <p className="bn mt-3 text-lg text-ink">{word.meaningBn}</p>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-ink/10 bg-white/70 p-4">
              <p className="bn text-[11px] uppercase tracking-[0.14em] text-ink-soft">
                ইংরেজি ব্যাখ্যা
              </p>
              <p className="mt-2 text-sm text-ink">{word.definitionEn}</p>
            </div>
            <div className="rounded-2xl border border-ink/10 bg-white/70 p-4">
              <p className="bn text-[11px] uppercase tracking-[0.14em] text-ink-soft">সমার্থক শব্দ</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {synonyms.length ? (
                  synonyms.map((s) => (
                    <span key={s} className="chip">
                      {s}
                    </span>
                  ))
                ) : (
                  <span className="bn text-sm text-ink-soft">—</span>
                )}
              </div>
            </div>
          </div>

          <figure className="mt-6 rounded-3xl border border-vermilion/25 bg-vermilion/6 p-5">
            <figcaption className="bn text-[11px] uppercase tracking-[0.14em] text-vermilion">
              উদাহরণ
            </figcaption>
            <blockquote className="mt-2">
              <p className="text-base italic text-ink">{word.exampleEn}</p>
              <p className="bn mt-2 text-lg text-bottle-deep">{word.exampleBn}</p>
              <p className="bn mt-2 text-sm text-ink-soft">ইংরেজি অর্থ: {word.exampleGloss}</p>
            </blockquote>
          </figure>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <WordActions
              wordId={word.id}
              english={word.english}
              initialSaved={savedIds.has(word.id)}
              canSave={Boolean(visitorId)}
            />
            <Link href={`/words/${word.slug}`} className="bn text-sm text-bottle-deep underline">
              শব্দটির পাতা
            </Link>
          </div>
        </article>

        <aside className="flex flex-col gap-4">
          <Countdown />

          <div className="card p-5">
            <p className="bn text-xs uppercase tracking-[0.14em] text-ink-soft">আজকের হিসাব</p>
            <dl className="bn mt-3 grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-2xl bg-bottle/8 p-3">
                <dt className="text-ink-soft">অভিধানে শব্দ</dt>
                <dd className="mt-1 text-2xl font-bold text-bottle-deep">
                  {toBengaliDigits(stats.words)}
                </dd>
              </div>
              <div className="rounded-2xl bg-vermilion/8 p-3">
                <dt className="text-ink-soft">প্রকাশিত দিন</dt>
                <dd className="mt-1 text-2xl font-bold text-vermilion">
                  {toBengaliDigits(stats.days)}
                </dd>
              </div>
              <div className="rounded-2xl bg-gold/12 p-3">
                <dt className="text-ink-soft">প্রিয়ে রাখা</dt>
                <dd className="mt-1 text-2xl font-bold text-gold">
                  {toBengaliDigits(savedWords.length)}
                </dd>
              </div>
              <div className="rounded-2xl bg-ink/6 p-3">
                <dt className="text-ink-soft">সঠিক উত্তর</dt>
                <dd className="mt-1 text-2xl font-bold text-ink">
                  {toBengaliDigits(stats.correctAnswers)}
                </dd>
              </div>
            </dl>
          </div>

          <div className="card p-5">
            <p className="bn text-sm font-semibold text-bottle-deep">দ্রুত শুরু</p>
            <ul className="bn mt-3 flex flex-col gap-2 text-sm text-ink-soft">
              <li>
                <Link className="hover:text-bottle" href="/quiz">
                  → আজকের কুইজ খেলুন
                </Link>
              </li>
              <li>
                <Link className="hover:text-bottle" href="/archive">
                  → পুরো অভিধান ঘুরে দেখুন
                </Link>
              </li>
              <li>
                <Link className="hover:text-bottle" href="/community">
                  → আপনার পছন্দের শব্দ প্রস্তাব করুন
                </Link>
              </li>
            </ul>
          </div>
        </aside>
      </section>

      {past.length ? (
        <section>
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="bn text-2xl font-bold text-ink">গত কয়েক দিনের শব্দ</h2>
              <p className="bn mt-1 text-sm text-ink-soft">
                একবার প্রকাশিত শব্দ হারায় না — নিচের তালিকায় জমা থাকে।
              </p>
            </div>
            <Link href="/archive" className="btn btn-ghost">
              সব দেখুন
            </Link>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {past.map((entry) => (
              <div key={entry.forDate} className="flex flex-col gap-2">
                <p className="bn text-xs text-ink-soft">{formatBengaliDateShort(entry.forDate)}</p>
                <WordCard word={entry.word} />
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <section className="card pattern-alpona p-6 sm:p-8">
        <h2 className="bn text-2xl font-bold text-bottle-deep">শব্দদিন কীভাবে কাজ করে</h2>
        <p className="bn mt-2 max-w-2xl text-sm text-ink-soft">
          কোনো তৈরি শব্দতালিকা নেই। প্রয়োজন হলে অ্যাপ নিজেই র‍্যান্ডম ইংরেজি শব্দ আনে, Datamuse
          থেকে প্রচলিততা দেখে, Free Dictionary থেকে অর্থ ও উদাহরণ নেয় এবং MyMemory দিয়ে
          বাংলায় অনুবাদ করে অভিধানে জমা রাখে। প্রতিদিন এশিয়া/ঢাকা সময় রাত ১২টায় যে শব্দটি সবচেয়ে
          কম প্রকাশিত সেটি বেছে নেওয়া হয় — ফলে পুরো অভিধান সমানভাবে ঘুরে আসে।
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {STEPS.map((step, i) => (
            <div key={step.title} className="rounded-2xl border border-ink/10 bg-white/70 p-5">
              <p className="bn text-xs text-vermilion">ধাপ {toBengaliDigits(i + 1)}</p>
              <p className="bn mt-1 text-lg font-semibold text-bottle-deep">{step.title}</p>
              <p className="bn mt-2 text-sm text-ink-soft">{step.body}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
