import Link from "next/link";

export default function NotFound() {
  return (
    <div className="card mx-auto max-w-xl p-10 text-center">
      <p className="bn text-6xl font-bold text-bottle-deep">৪০৪</p>
      <p className="bn mt-4 text-lg text-ink">এই শব্দটি অভিধানে নেই।</p>
      <p className="bn mt-2 text-sm text-ink-soft">
        বানান একবার দেখে নিন, অথবা অভিধান পাতা থেকে খুঁজে নিন।
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/archive" className="btn btn-primary">
          অভিধানে যান
        </Link>
        <Link href="/" className="btn btn-ghost">
          আজকের শব্দ
        </Link>
      </div>
    </div>
  );
}
