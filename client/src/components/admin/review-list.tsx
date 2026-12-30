"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Star } from "lucide-react";
import { call } from "@/lib/client-api";
import { ghostBtn } from "./ui";

export type AdminReview = { id: string; courseTitle: string; authorName: string; rating: number; body: string; hidden: boolean; createdAt: string };

export function ReviewList({ reviews }: { reviews: AdminReview[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function toggle(r: AdminReview) {
    setBusy(r.id);
    setError(null);
    const res = await call(`/api/admin/reviews/${r.id}`, { method: "PATCH", body: { hidden: !r.hidden } });
    setBusy(null);
    if (!res.ok) {
      setError(res.error ?? "Could not update the review.");
      return;
    }
    router.refresh();
  }

  if (reviews.length === 0) {
    return <p className="rounded-3xl border border-dashed border-line p-10 text-center text-muted">No reviews yet.</p>;
  }

  return (
    <div className="space-y-4">
      {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
      <ul className="space-y-4">
        {reviews.map((r) => (
          <li key={r.id} className={`rounded-3xl border bg-surface p-6 ${r.hidden ? "border-line opacity-60" : "border-line"}`}>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="font-semibold">{r.authorName} <span className="font-normal text-muted">on {r.courseTitle}</span></p>
                <p className="flex gap-0.5 pt-1" aria-label={`${r.rating} out of 5`}>
                  {[1, 2, 3, 4, 5].map((n) => <Star key={n} aria-hidden className={`size-4 ${n <= r.rating ? "fill-accent text-accent" : "text-muted"}`} />)}
                </p>
              </div>
              <button type="button" disabled={busy === r.id} onClick={() => toggle(r)} className={ghostBtn}>
                {r.hidden ? "Show on site" : "Hide from site"}
              </button>
            </div>
            {r.body && <p className="mt-3 text-muted">{r.body}</p>}
            {r.hidden && <p className="mt-2 font-mono text-xs text-muted">Hidden from visitors</p>}
          </li>
        ))}
      </ul>
    </div>
  );
}
