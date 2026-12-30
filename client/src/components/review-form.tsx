"use client";

import { useId, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Star } from "lucide-react";
import { call } from "@/lib/client-api";

export function ReviewForm({ slug, initialRating, initialBody }: { slug: string; initialRating: number | null; initialBody: string | null }) {
  const id = useId();
  const router = useRouter();
  const [rating, setRating] = useState(initialRating ?? 0);
  const [hover, setHover] = useState(0);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (rating < 1) {
      setStatus("error");
      setError("Choose a star rating first.");
      return;
    }
    const body = String(new FormData(e.currentTarget).get("body") ?? "");
    setStatus("saving");
    setError(null);
    const res = await call(`/api/courses/${slug}/reviews`, { method: "POST", body: { rating, body } });
    if (!res.ok) {
      setStatus("error");
      setError(res.error ?? "Could not save your review.");
      return;
    }
    setStatus("saved");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4 rounded-3xl border border-line bg-surface p-6" noValidate>
      <fieldset className="grid gap-2">
        <legend className="text-sm font-semibold">Your rating</legend>
        <div className="flex gap-1" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className="cursor-pointer rounded p-1 focus-within:outline-2 focus-within:outline-accent">
              <input type="radio" name="rating" value={n} className="sr-only" checked={rating === n} onChange={() => setRating(n)} aria-label={`${n} star${n > 1 ? "s" : ""}`} />
              <Star
                aria-hidden
                onMouseEnter={() => setHover(n)}
                className={`size-7 ${(hover || rating) >= n ? "fill-accent text-accent" : "text-muted"}`}
              />
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-2">
        <label htmlFor={`${id}-body`} className="text-sm font-semibold">Comment (optional)</label>
        <textarea id={`${id}-body`} name="body" rows={3} defaultValue={initialBody ?? ""} maxLength={1000} className="w-full rounded-xl border border-line bg-bg px-4 py-3 focus:border-accent focus:outline-none" />
      </div>
      {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
      {status === "saved" && <p role="status" className="text-sm text-accent">Thanks, your review is saved.</p>}
      <button type="submit" disabled={status === "saving"} className="justify-self-start rounded-full bg-accent px-5 py-2.5 font-semibold text-accent-ink disabled:opacity-70">
        {status === "saving" ? "Saving…" : initialRating ? "Update review" : "Post review"}
      </button>
    </form>
  );
}
