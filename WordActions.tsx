"use client";

import { useState } from "react";

type Props = {
  wordId: number;
  english: string;
  initialSaved: boolean;
  canSave: boolean;
};

export default function WordActions({ wordId, english, initialSaved, canSave }: Props) {
  const [saved, setSaved] = useState(initialSaved);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function toggleSave() {
    if (!canSave) {
      setMessage("কুকি সক্রিয় করে প্রিয় তালিকায় রাখুন।");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/favorites", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ wordId }),
      });
      const data = (await res.json()) as { saved?: boolean };
      if (typeof data.saved === "boolean") {
        setSaved(data.saved);
        setMessage(data.saved ? "প্রিয় তালিকায় যোগ হয়েছে।" : "প্রিয় তালিকা থেকে সরানো হয়েছে।");
      }
    } catch {
      setMessage("সংযোগে সমস্যা হয়েছে।");
    } finally {
      setBusy(false);
    }
  }

  async function share() {
    const text = `"${english}" — শব্দদিন থেকে আজকের ইংরেজি শব্দ ও তার বাংলা অর্থ`;
    try {
      if (typeof navigator !== "undefined" && navigator.share) {
        await navigator.share({ title: "শব্দদিন", text });
        return;
      }
      await navigator.clipboard.writeText(`${text}: ${window.location.href}`);
      setMessage("লিংক কপি হয়েছে।");
    } catch {
      setMessage("শেয়ার করা গেল না।");
    }
  }

  function speak() {
    if (typeof window === "undefined" || !window.speechSynthesis) {
      setMessage("এই ব্রাউজারে উচ্চারণ সমর্থিত নয়।");
      return;
    }
    const utterance = new SpeechSynthesisUtterance(english);
    utterance.lang = "en-GB";
    utterance.rate = 0.9;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" onClick={speak} className="btn btn-ghost">
        🔊 উচ্চারণ
      </button>
      <button
        type="button"
        onClick={toggleSave}
        disabled={busy}
        className={`btn ${saved ? "btn-primary" : "btn-ghost"} ${busy ? "opacity-60" : ""}`}
      >
        {saved ? "★ প্রিয়ে আছে" : "☆ প্রিয়ে রাখুন"}
      </button>
      <button type="button" onClick={share} className="btn btn-ghost">
        ↗ শেয়ার
      </button>
      {message ? <span className="bn text-xs text-ink-soft">{message}</span> : null}
    </div>
  );
}
