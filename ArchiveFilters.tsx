"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { LEVELS } from "@/lib/taxonomy";

export default function ArchiveFilters({ categories }: { categories: string[] }) {
  const router = useRouter();
  const params = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");
  const category = params.get("category") ?? "all";
  const level = params.get("level") ?? "all";

  function update(next: Record<string, string>) {
    const search = new URLSearchParams(params.toString());
    for (const [key, value] of Object.entries(next)) {
      if (!value || value === "all") search.delete(key);
      else search.set(key, value);
    }
    search.delete("page");
    router.push(`/archive?${search.toString()}`);
  }

  return (
    <form
      className="card flex flex-wrap items-end gap-3 p-4"
      onSubmit={(event) => {
        event.preventDefault();
        update({ q });
      }}
    >
      <label className="flex min-w-[220px] flex-1 flex-col gap-1">
        <span className="bn text-xs text-ink-soft">শব্দ খুঁজুন (ইংরেজি বা বাংলা)</span>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="patience / ধৈর্য" />
      </label>

      <label className="flex flex-col gap-1">
        <span className="bn text-xs text-ink-soft">বিষয়</span>
        <select
          className="bn"
          value={category}
          onChange={(e) => update({ category: e.target.value })}
        >
          <option value="all">সব বিষয়</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1">
        <span className="bn text-xs text-ink-soft">মাত্রা</span>
        <select className="bn" value={level} onChange={(e) => update({ level: e.target.value })}>
          <option value="all">সব মাত্রা</option>
          {LEVELS.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </select>
      </label>

      <button type="submit" className="btn btn-primary">
        খুঁজুন
      </button>
      <button
        type="button"
        className="btn btn-ghost"
        onClick={() => {
          setQ("");
          router.push("/archive");
        }}
      >
        মুছে ফেলুন
      </button>
    </form>
  );
}
