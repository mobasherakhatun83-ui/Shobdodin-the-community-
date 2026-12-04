"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "আজকের শব্দ", sub: "Today" },
  { href: "/archive", label: "অভিধান", sub: "Dictionary" },
  { href: "/quiz", label: "কুইজ", sub: "Quiz" },
  { href: "/saved", label: "প্রিয় তালিকা", sub: "Saved" },
  { href: "/community", label: "পাঠকের প্রস্তাব", sub: "Community" },
];

export default function SiteNav() {
  const pathname = usePathname();
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-40 border-b border-ink/10 bg-paper/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link href="/" className="group flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-bottle text-lg font-bold text-white shadow-inner">
            শ
          </span>
          <span className="leading-tight">
            <span className="bn block text-lg font-bold text-bottle-deep">শব্দদিন</span>
            <span className="block text-[11px] uppercase tracking-[0.16em] text-ink-soft">
              Bengali Word of the Day
            </span>
          </span>
        </Link>

        <nav className="flex flex-wrap items-center gap-1">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`bn rounded-full px-3 py-1.5 text-sm transition ${
                isActive(link.href)
                  ? "bg-bottle text-white"
                  : "text-ink-soft hover:bg-bottle/10 hover:text-bottle-deep"
              }`}
            >
              {link.label}
            </Link>
          ))}
          <Link href="/curate" className="bn ml-1 rounded-full border border-vermilion/40 px-3 py-1.5 text-sm text-vermilion transition hover:bg-vermilion hover:text-white">
            সম্পাদনা
          </Link>
        </nav>
      </div>
    </header>
  );
}
