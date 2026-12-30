"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { call } from "@/lib/client-api";

export function EnrollButton({ slug, loggedIn, enrolled, firstLessonId }: { slug: string; loggedIn: boolean; enrolled: boolean; firstLessonId: string | null }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (enrolled && firstLessonId) {
    return (
      <Link href={`/courses/${slug}/lessons/${firstLessonId}`} className="inline-flex justify-center rounded-full bg-accent px-6 py-3 font-semibold text-accent-ink">
        Continue learning
      </Link>
    );
  }

  if (!loggedIn) {
    return (
      <Link href={`/register?next=/courses/${slug}`} className="inline-flex justify-center rounded-full bg-accent px-6 py-3 font-semibold text-accent-ink">
        Create a free account to enrol
      </Link>
    );
  }

  async function enrol() {
    setPending(true);
    setError(null);
    const res = await call(`/api/courses/${slug}/enroll`, { method: "POST" });
    setPending(false);
    if (!res.ok) {
      setError(res.error ?? "Could not enrol. Please try again.");
      return;
    }
    router.refresh();
  }

  return (
    <div className="space-y-2">
      <button type="button" onClick={enrol} disabled={pending} className="inline-flex w-full justify-center rounded-full bg-accent px-6 py-3 font-semibold text-accent-ink disabled:opacity-70 sm:w-auto">
        {pending ? "Enrolling…" : "Enrol for free"}
      </button>
      {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
    </div>
  );
}
