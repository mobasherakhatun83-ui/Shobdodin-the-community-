"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toBengaliDigits } from "@/lib/date";

export type QuizItem = {
  wordId: number;
  prompt: string;
  meaningBn: string;
  options: string[];
  answer: number;
};

export default function QuizGame({ questions }: { questions: QuizItem[] }) {
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [results, setResults] = useState<boolean[]>([]);
  const [done, setDone] = useState(false);
  const [saving, setSaving] = useState(false);

  const current = questions[index];
  const correctCount = results.filter(Boolean).length;

  async function finish(finalResults: boolean[]) {
    setDone(true);
    setSaving(true);
    try {
      await fetch("/api/quiz", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          results: questions.map((q, i) => ({ wordId: q.wordId, correct: finalResults[i] })),
        }),
      });
    } catch {
      /* offline is fine — the score is still shown */
    } finally {
      setSaving(false);
    }
  }

  function choose(option: number) {
    if (picked !== null) return;
    setPicked(option);
    const next = [...results, option === current.answer];
    setResults(next);
    if (next.length === questions.length) void finish(next);
  }

  function next() {
    setPicked(null);
    setIndex((i) => i + 1);
  }

  function restart() {
    setPicked(null);
    setResults([]);
    setDone(false);
    setIndex(0);
    router.refresh();
  }

  if (questions.length === 0) {
    return (
      <p className="bn card p-6 text-ink-soft">
        অভিধানে এখনো যথেষ্ট শব্দ জমেনি — একটু পরে আবার চেষ্টা করুন।
      </p>
    );
  }

  if (done) {
    const score = correctCount;
    return (
      <div className="card rise p-8 text-center">
        <p className="bn text-sm uppercase tracking-[0.16em] text-ink-soft">ফলাফল</p>
        <p className="bn mt-3 text-5xl font-bold text-bottle-deep">
          {toBengaliDigits(score)} / {toBengaliDigits(questions.length)}
        </p>
        <p className="bn mt-3 text-ink-soft">
          {score === questions.length
            ? "দুর্দান্ত! পুরো নম্বর — অভিধানটি এখন আপনার হাতের মুঠোয়।"
            : score >= questions.length / 2
              ? "ভালো হয়েছে। ভুল শব্দগুলো অভিধানে একবার দেখে নিন।"
              : "উদ্বেগ নেই — অভিধান পাতায় শব্দগুলো পড়ে আবার চেষ্টা করুন।"}
        </p>
        {saving ? (
          <p className="bn mt-3 text-xs text-ink-soft">অগ্রগতি সংরক্ষণ হচ্ছে…</p>
        ) : (
          <p className="bn mt-3 text-xs text-ink-soft">
            সঠিক উত্তরগুলো আপনার শেখার হিসাবে যোগ হয়েছে।
          </p>
        )}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button type="button" className="btn btn-primary" onClick={restart}>
            আবার খেলুন
          </button>
          <a className="btn btn-ghost" href="/archive">
            অভিধানে যান
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="card rise p-6 sm:p-8">
      <div className="flex items-center justify-between gap-3">
        <span className="bn text-xs text-ink-soft">
          প্রশ্ন {toBengaliDigits(index + 1)} / {toBengaliDigits(questions.length)}
        </span>
        <span className="bn chip">সঠিক {toBengaliDigits(correctCount)}</span>
      </div>

      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-ink/10">
        <div
          className="h-full rounded-full bg-bottle transition-all"
          style={{ width: `${(index / questions.length) * 100}%` }}
        />
      </div>

      <p className="bn mt-6 text-sm text-ink-soft">নিচের কোনটি এই ইংরেজি শব্দের অর্থ?</p>
      <p className="word-mark mt-2 text-4xl font-bold tracking-tight text-ink">{current.prompt}</p>

      <div className="mt-6 grid gap-3">
        {current.options.map((option, i) => {
          const isAnswer = i === current.answer;
          const isPicked = picked === i;
          const state =
            picked === null
              ? "border-ink/15 bg-white/70 hover:border-bottle hover:bg-bottle/5"
              : isAnswer
                ? "border-bottle bg-bottle/10 text-bottle-deep"
                : isPicked
                  ? "border-vermilion bg-vermilion/10 text-vermilion"
                  : "border-ink/10 bg-white/40 opacity-60";
          return (
            <button
              key={option}
              type="button"
              disabled={picked !== null}
              onClick={() => choose(i)}
              className={`bn flex items-center justify-between rounded-2xl border px-4 py-3 text-left text-lg transition ${state}`}
            >
              <span>{option}</span>
              {picked !== null && isAnswer ? <span>✓</span> : null}
              {picked !== null && isPicked && !isAnswer ? <span>✕</span> : null}
            </button>
          );
        })}
      </div>

      {picked !== null ? (
        <div className="mt-6 rounded-2xl border border-ink/10 bg-paper-deep/70 p-4">
          <p className="bn text-sm text-ink">
            <span className="font-semibold">{current.prompt}</span> — {current.meaningBn}
          </p>
          <button type="button" className="btn btn-primary mt-4" onClick={next}>
            {index + 1 === questions.length ? "ফলাফল দেখুন" : "পরের প্রশ্ন"}
          </button>
        </div>
      ) : null}
    </div>
  );
}
