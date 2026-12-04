"use client";

import { useEffect, useState } from "react";
import { toBengaliDigits } from "@/lib/date";

export default function Countdown() {
  const [remaining, setRemaining] = useState<number | null>(null);

  useEffect(() => {
    function tick() {
      const formatter = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Dhaka",
        hour12: false,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      });
      const [h, m, s] = formatter.format(new Date()).split(":").map(Number);
      setRemaining((86_400 - (h * 3600 + m * 60 + s)) * 1000);
    }
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);

  const label =
    remaining === null
      ? "হিসাব হচ্ছে…"
      : (() => {
          const totalSeconds = Math.max(0, Math.floor(remaining / 1000));
          const h = Math.floor(totalSeconds / 3600);
          const m = Math.floor((totalSeconds % 3600) / 60);
          const s = totalSeconds % 60;
          return `${toBengaliDigits(String(h).padStart(2, "0"))}:${toBengaliDigits(
            String(m).padStart(2, "0"),
          )}:${toBengaliDigits(String(s).padStart(2, "0"))}`;
        })();

  return (
    <div className="rounded-2xl border border-ink/10 bg-white/70 px-4 py-3">
      <p className="bn text-[11px] uppercase tracking-[0.14em] text-ink-soft">
        পরের শব্দ আসছে
      </p>
      <p className="bn mt-1 text-2xl font-bold tabular-nums text-vermilion">{label}</p>
    </div>
  );
}
