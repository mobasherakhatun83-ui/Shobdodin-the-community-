import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import SiteNav from "@/components/SiteNav";
import "./globals.css";

export const metadata: Metadata = {
  title: "শব্দদিন · Bengali Word of the Day",
  description:
    "প্রতিদিন একটি নতুন ইংরেজি শব্দ ও তার বাংলা অর্থ, উচ্চারণ, উদাহরণ বাক্য আর কুইজ — বাঙালি পাঠকের জন্য।",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="bn">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Serif+Bengali:wght@400;500;600;700&family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen antialiased">
        <SiteNav />
        <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">{children}</main>
        <footer className="mt-16 border-t border-ink/10 bg-paper-deep/60">
          <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="bn text-lg font-semibold text-bottle-deep">শব্দদিন</p>
              <p className="bn mt-1 max-w-md text-sm text-ink-soft">
                প্রতিদিন একটি নতুন ইংরেজি শব্দ, তার বাংলা অর্থ ও ব্যবহার — শিক্ষার্থী, অভিভাবক ও
                ভাষাপ্রেমীদের জন্য নিঃশুল্ক।
              </p>
            </div>
            <div className="bn flex flex-wrap gap-4 text-sm text-ink-soft">
              <Link className="hover:text-bottle" href="/archive">
                অভিধান
              </Link>
              <Link className="hover:text-bottle" href="/quiz">
                কুইজ
              </Link>
              <Link className="hover:text-bottle" href="/community">
                প্রস্তাব দিন
              </Link>
              <Link className="hover:text-bottle" href="/api/today">
                API
              </Link>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
