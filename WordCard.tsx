import Link from "next/link";
import type { Word } from "@/db/schema";
import { toBengaliDigits } from "@/lib/date";

export function LevelBadge({ level }: { level: string }) {
  const tone =
    level === "সহজ"
      ? "bg-bottle/10 text-bottle-deep border-bottle/25"
      : level === "কঠিন"
        ? "bg-vermilion/10 text-vermilion border-vermilion/30"
        : "bg-gold/15 text-gold border-gold/35";
  return <span className={`chip ${tone}`}>{level}</span>;
}

export default function WordCard({ word, index }: { word: Word; index?: number }) {
  return (
    <Link
      href={`/words/${word.slug}`}
      className="card-tilt group flex h-full flex-col gap-3 p-5 transition hover:-translate-y-0.5 hover:border-bottle/40"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="chip">{word.category}</span>
        {typeof index === "number" ? (
          <span className="bn text-xs text-ink-soft">#{toBengaliDigits(index)}</span>
        ) : (
          <LevelBadge level={word.level} />
        )}
      </div>

      <div>
        <p className="text-lg font-semibold tracking-tight text-ink group-hover:text-bottle-deep">
          {word.english}
        </p>
        <p className="bn text-2xl font-bold leading-snug text-bottle-deep">{word.bengali}</p>
      </div>

      <p className="bn text-sm text-ink-soft">{word.meaningBn}</p>
      <p className="bn mt-auto border-t border-ink/10 pt-3 text-xs text-ink-soft">
        উচ্চারণ: <span className="font-semibold">{word.pronunciation}</span>
      </p>
    </Link>
  );
}
