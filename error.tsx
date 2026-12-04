"use client";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="card mx-auto max-w-xl p-10 text-center">
      <p className="bn text-4xl font-bold text-vermilion">সাময়িক সমস্যা</p>
      <p className="bn mt-4 text-ink">
        শব্দ আনার উৎস (dictionary API / অনুবাদ সেবা) এখন সাড়া দিচ্ছে না।
      </p>
      <p className="bn mt-2 text-sm text-ink-soft">
        একটু পরে আবার চেষ্টা করুন — অভিধানে যে শব্দগুলো আগেই আছে সেগুলো স্বাভাবিকভাবে পড়া যাবে।
      </p>
      {error?.message ? (
        <p className="mt-4 break-words text-xs text-ink-soft/70">{error.message}</p>
      ) : null}
      <button type="button" className="btn btn-primary mt-6" onClick={reset}>
        আবার চেষ্টা করুন
      </button>
    </div>
  );
}
