"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LEVELS } from "@/lib/taxonomy";
import { toBengaliDigits } from "@/lib/date";

type Pending = {
  id: number;
  name: string;
  english: string;
  bengali: string;
  meaningBn: string;
  note: string;
};

const EMPTY = {
  english: "",
  bengali: "",
  pronunciation: "",
  partOfSpeech: "noun",
  category: "দৈনন্দিন",
  level: LEVELS[0],
  meaningBn: "",
  definitionEn: "",
  exampleEn: "",
  exampleBn: "",
  exampleGloss: "",
  synonyms: "",
};

export default function CurateForm({
  pending,
  categories,
}: {
  pending: Pending[];
  categories: string[];
}) {
  const router = useRouter();
  const [form, setForm] = useState({ ...EMPTY });
  const [status, setStatus] = useState<"idle" | "saving" | "ok" | "error">("idle");
  const [busyId, setBusyId] = useState<number | null>(null);
  const [harvest, setHarvest] = useState<"idle" | "running" | "done" | "failed">("idle");
  const [harvestNote, setHarvestNote] = useState<string | null>(null);

  async function pullFromApi() {
    setHarvest("running");
    setHarvestNote(null);
    try {
      const res = await fetch("/api/words/fetch", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ count: 8 }),
      });
      const data = (await res.json()) as { note?: string; added?: number; error?: string };
      setHarvest(res.ok ? "done" : "failed");
      setHarvestNote(data.note ?? (data.added !== undefined ? `${data.added} যোগ হয়েছে` : "ব্যর্থ"));
      router.refresh();
    } catch {
      setHarvest("failed");
      setHarvestNote("API-তে পৌঁছানো গেল না।");
    }
  }

  function set<K extends keyof typeof form>(key: K, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setStatus("saving");
    try {
      const res = await fetch("/api/words", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error("failed");
      setStatus("ok");
      setForm({ ...EMPTY });
      router.refresh();
    } catch {
      setStatus("error");
    }
  }

  async function approve(id: number) {
    setBusyId(id);
    try {
      await fetch("/api/suggestions", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id }),
      });
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  const field = "flex flex-col gap-1";

  return (
    <div className="flex flex-col gap-8">
      <section className="card-tilt pattern-river p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-xl">
            <span className="chip">live · API</span>
            <h2 className="bn mt-3 text-xl font-bold text-bottle-deep">
              নতুন শব্দ সরাসরি API থেকে আসে
            </h2>
            <p className="bn mt-2 text-sm text-ink-soft">
              কোনো তৈরি তালিকা নেই। একটি র‍্যান্ডম ইংরেজি শব্দ নেওয়া হয়, Datamuse থেকে প্রচলিততা
              (frequency) দেখা হয়, Free Dictionary থেকে অর্থ-ব্যাখ্যা ও উদাহরণ নেওয়া হয়, তারপর
              MyMemory দিয়ে ইংরেজি থেকে বাংলায় অনুবাদ করা হয় — সবই সময়ের মধ্যে ঘটে।
            </p>
          </div>
          <button
            type="button"
            className="btn btn-vermilion"
            disabled={harvest === "running"}
            onClick={pullFromApi}
          >
            {harvest === "running" ? "API থেকে আনা হচ্ছে…" : "⚙ ৮টি নতুন শব্দ আনুন"}
          </button>
        </div>
        {harvestNote ? (
          <p
            className={`bn mt-4 text-sm ${
              harvest === "failed" ? "text-vermilion" : "text-bottle-deep"
            }`}
          >
            {harvestNote}
          </p>
        ) : null}
      </section>

      <form onSubmit={submit} className="card flex flex-col gap-4 p-6">
        <div>
          <h2 className="bn text-xl font-bold text-bottle-deep">হাতে করে শব্দ যোগ করুন</h2>
          <p className="bn mt-1 text-sm text-ink-soft">
            প্রয়োজন হলে সম্পাদক নিজেও শব্দ লিখে দিতে পারেন — তাও প্রতিদিনের ঘূর্ণনে স্বয়ংক্রিয়ভাবে
            ঢুকে যাবে।
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className={field}>
            <span className="bn text-xs text-ink-soft">ইংরেজি শব্দ *</span>
            <input value={form.english} onChange={(e) => set("english", e.target.value)} required />
          </label>
          <label className={field}>
            <span className="bn text-xs text-ink-soft">বাংলা অর্থ *</span>
            <input
              className="bn"
              value={form.bengali}
              onChange={(e) => set("bengali", e.target.value)}
              required
            />
          </label>
          <label className={field}>
            <span className="bn text-xs text-ink-soft">বাংলা উচ্চারণ</span>
            <input
              className="bn"
              value={form.pronunciation}
              onChange={(e) => set("pronunciation", e.target.value)}
              placeholder="রেজিলিয়েন্স"
            />
          </label>
          <label className={field}>
            <span className="bn text-xs text-ink-soft">প্রকারভেদ</span>
            <select
              value={form.partOfSpeech}
              onChange={(e) => set("partOfSpeech", e.target.value)}
            >
              {["noun", "verb", "adjective", "adverb", "noun, verb", "noun phrase"].map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </label>
          <label className={field}>
            <span className="bn text-xs text-ink-soft">বিষয়</span>
            <select className="bn" value={form.category} onChange={(e) => set("category", e.target.value)}>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <label className={field}>
            <span className="bn text-xs text-ink-soft">মাত্রা</span>
            <select className="bn" value={form.level} onChange={(e) => set("level", e.target.value)}>
              {LEVELS.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className={field}>
          <span className="bn text-xs text-ink-soft">বাংলা ব্যাখ্যা *</span>
          <input
            className="bn"
            value={form.meaningBn}
            onChange={(e) => set("meaningBn", e.target.value)}
            required
          />
        </label>
        <label className={field}>
          <span className="text-xs text-ink-soft">English definition *</span>
          <input value={form.definitionEn} onChange={(e) => set("definitionEn", e.target.value)} required />
        </label>
        <label className={field}>
          <span className="text-xs text-ink-soft">English example *</span>
          <input value={form.exampleEn} onChange={(e) => set("exampleEn", e.target.value)} required />
        </label>
        <label className={field}>
          <span className="bn text-xs text-ink-soft">বাংলা অনুবাদ *</span>
          <input
            className="bn"
            value={form.exampleBn}
            onChange={(e) => set("exampleBn", e.target.value)}
            required
          />
        </label>
        <label className={field}>
          <span className="text-xs text-ink-soft">English gloss *</span>
          <input value={form.exampleGloss} onChange={(e) => set("exampleGloss", e.target.value)} required />
        </label>
        <label className={field}>
          <span className="text-xs text-ink-soft">Synonyms (comma separated)</span>
          <input value={form.synonyms} onChange={(e) => set("synonyms", e.target.value)} />
        </label>

        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" className="btn btn-primary" disabled={status === "saving"}>
            {status === "saving" ? "সংরক্ষণ হচ্ছে…" : "অভিধানে যোগ করুন"}
          </button>
          {status === "ok" ? (
            <span className="bn text-sm text-bottle-deep">যোগ হয়েছে।</span>
          ) : null}
          {status === "error" ? (
            <span className="bn text-sm text-vermilion">
              যোগ হয়নি — এই শব্দ হয়তো আগেই আছে।
            </span>
          ) : null}
        </div>
      </form>

      <section className="card p-6">
        <h2 className="bn text-xl font-bold text-bottle-deep">
          পাঠকের প্রস্তাব ({toBengaliDigits(pending.length)})
        </h2>
        <p className="bn mt-1 text-sm text-ink-soft">
          অনুমোদন করলে শব্দটি সরাসরি অভিধানে চলে যাবে এবং পরবর্তী কোনো দিনে প্রকাশ হবে।
        </p>
        <ul className="mt-4 flex flex-col gap-3">
          {pending.length === 0 ? (
            <li className="bn text-sm text-ink-soft">এখনো কোনো প্রস্তাব জমা হয়নি।</li>
          ) : (
            pending.map((item) => (
              <li
                key={item.id}
                className="flex flex-wrap items-start justify-between gap-3 rounded-2xl border border-ink/10 bg-white/70 p-4"
              >
                <div>
                  <p className="text-sm font-semibold">
                    {item.english} → <span className="bn text-bottle-deep">{item.bengali}</span>
                  </p>
                  {item.meaningBn ? (
                    <p className="bn mt-1 text-sm text-ink-soft">{item.meaningBn}</p>
                  ) : null}
                  {item.note ? (
                    <p className="bn mt-1 text-xs text-ink-soft">“{item.note}”</p>
                  ) : null}
                  <p className="bn mt-1 text-xs text-ink-soft">
                    প্রস্তাবক: {item.name || "নাম নেই"}
                  </p>
                </div>
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={busyId === item.id}
                  onClick={() => approve(item.id)}
                >
                  অনুমোদন
                </button>
              </li>
            ))
          )}
        </ul>
      </section>
    </div>
  );
}
