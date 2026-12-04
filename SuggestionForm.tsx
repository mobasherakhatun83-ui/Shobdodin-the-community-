"use client";

import { useState } from "react";

export default function SuggestionForm() {
  const [form, setForm] = useState({
    name: "",
    english: "",
    bengali: "",
    meaningBn: "",
    note: "",
  });
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");

  function set<K extends keyof typeof form>(key: K, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setStatus("sending");
    try {
      const res = await fetch("/api/suggestions", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error("failed");
      setStatus("done");
      setForm({ name: "", english: "", bengali: "", meaningBn: "", note: "" });
    } catch {
      setStatus("error");
    }
  }

  return (
    <form onSubmit={submit} className="card flex flex-col gap-4 p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1">
          <span className="bn text-xs text-ink-soft">আপনার নাম (ঐচ্ছিক)</span>
          <input
            className="bn"
            value={form.name}
            onChange={(e) => set("name", e.target.value)}
            placeholder="রাফিয়া আক্তার"
            maxLength={80}
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="bn text-xs text-ink-soft">ইংরেজি শব্দ *</span>
          <input
            value={form.english}
            onChange={(e) => set("english", e.target.value)}
            placeholder="resilience"
            required
            maxLength={140}
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="bn text-xs text-ink-soft">বাংলা অর্থ *</span>
          <input
            className="bn"
            value={form.bengali}
            onChange={(e) => set("bengali", e.target.value)}
            placeholder="স্থিতিস্থাপকতা"
            required
            maxLength={200}
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="bn text-xs text-ink-soft">সংক্ষিপ্ত ব্যাখ্যা</span>
          <input
            className="bn"
            value={form.meaningBn}
            onChange={(e) => set("meaningBn", e.target.value)}
            placeholder="কঠিন সময়ের পরেও সেরে ওঠার ক্ষমতা।"
            maxLength={300}
          />
        </label>
      </div>

      <label className="flex flex-col gap-1">
        <span className="bn text-xs text-ink-soft">কেন এই শব্দটি দরকার?</span>
        <textarea
          className="bn"
          rows={3}
          value={form.note}
          onChange={(e) => set("note", e.target.value)}
          placeholder="ক্লাসের বন্ধুদের বোঝাতে এই শব্দটি প্রায়ই লাগে।"
          maxLength={400}
        />
      </label>

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" className="btn btn-primary" disabled={status === "sending"}>
          {status === "sending" ? "পাঠানো হচ্ছে…" : "প্রস্তাব পাঠান"}
        </button>
        {status === "done" ? (
          <span className="bn text-sm text-bottle-deep">
            ধন্যবাদ! আপনার প্রস্তাব সম্পাদকের তালিকায় জুড়েছে।
          </span>
        ) : null}
        {status === "error" ? (
          <span className="bn text-sm text-vermilion">পাঠানো যায়নি, আবার চেষ্টা করুন।</span>
        ) : null}
      </div>
    </form>
  );
}
