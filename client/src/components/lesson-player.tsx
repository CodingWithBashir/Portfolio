"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Award, CheckCircle2, ChevronLeft, ChevronRight, FileText } from "lucide-react";
import { call } from "@/lib/client-api";

type Lesson = {
  id: string;
  title: string;
  kind: "text" | "file" | "video";
  durationMin: number;
  body: string | null;
  fileUrl: string | null;
};

export function LessonPlayer({
  courseSlug,
  lesson,
  done: initialDone,
  prevHref,
  nextHref,
}: {
  courseSlug: string;
  lesson: Lesson;
  done: boolean;
  prevHref: string | null;
  nextHref: string | null;
}) {
  const router = useRouter();
  const [done, setDone] = useState(initialDone);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [certificate, setCertificate] = useState<string | null>(null);

  async function toggle() {
    setPending(true);
    setError(null);
    const res = await call<{ completedLessonIds: string[]; certificate: { code: string } | null }>(
      `/api/courses/${courseSlug}/lessons/${lesson.id}/progress`,
      { method: "POST", body: { done: !done } },
    );
    setPending(false);
    if (!res.ok) {
      setError(res.error ?? "Could not save progress.");
      return;
    }
    setDone(!done);
    if (res.data.certificate) setCertificate(res.data.certificate.code);
    router.refresh();
  }

  return (
    <article className="min-w-0 space-y-8">
      <header className="space-y-3">
        <p className="font-mono text-xs uppercase tracking-widest text-muted">{lesson.durationMin} min · {lesson.kind === "text" ? "Reading" : lesson.kind === "video" ? "Video" : "Document"}</p>
        <h1 className="text-3xl font-bold sm:text-4xl">{lesson.title}</h1>
      </header>

      {certificate && (
        <div role="status" className="flex flex-col gap-3 rounded-3xl border border-accent/50 bg-surface p-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-3 font-semibold"><Award className="size-6 text-accent" aria-hidden /> Course complete. Your certificate is ready.</p>
          <Link href={`/verify/${certificate}`} className="font-semibold text-accent underline-offset-4 hover:underline">View certificate</Link>
        </div>
      )}

      {lesson.kind === "text" && (
        <div className="whitespace-pre-line rounded-3xl border border-line bg-surface p-6 text-lg leading-relaxed text-fg sm:p-10">
          {lesson.body}
        </div>
      )}

      {lesson.kind === "video" && lesson.fileUrl && (
        <video controls preload="metadata" className="aspect-video w-full rounded-3xl border border-line bg-black" src={lesson.fileUrl}>
          <track kind="captions" />
          Your browser cannot play this video.
        </video>
      )}

      {lesson.kind === "file" && lesson.fileUrl && (
        <div className="space-y-3">
          <iframe title={lesson.title} src={lesson.fileUrl} className="h-[70vh] w-full rounded-3xl border border-line bg-surface" />
          <a href={lesson.fileUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm font-semibold text-accent underline-offset-4 hover:underline">
            <FileText className="size-4" aria-hidden /> Open PDF in a new tab
          </a>
        </div>
      )}

      <div className="flex flex-col gap-4 border-t border-line pt-8 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={toggle}
          disabled={pending}
          aria-pressed={done}
          className={`inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 font-semibold transition-colors disabled:opacity-70 ${done ? "border border-accent text-accent" : "bg-accent text-accent-ink"}`}
        >
          <CheckCircle2 className="size-5" aria-hidden />
          {pending ? "Saving…" : done ? "Completed (undo)" : "Mark as complete"}
        </button>
        <div className="flex gap-3">
          {prevHref ? (
            <Link href={prevHref} className="inline-flex items-center gap-1 rounded-full border border-line px-4 py-2.5 text-sm hover:border-accent">
              <ChevronLeft className="size-4" aria-hidden /> Previous
            </Link>
          ) : null}
          {nextHref ? (
            <Link href={nextHref} className="inline-flex items-center gap-1 rounded-full border border-line px-4 py-2.5 text-sm hover:border-accent">
              Next <ChevronRight className="size-4" aria-hidden />
            </Link>
          ) : null}
        </div>
      </div>
      {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
    </article>
  );
}
