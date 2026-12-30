"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { call } from "@/lib/client-api";
import { LessonEditor, LessonRow, type LessonValues } from "./lesson-editor";
import { card, ghostBtn, hint } from "./ui";

export type AdminLesson = {
  id: string;
  title: string;
  kind: "text" | "file" | "video";
  durationMin: number;
  body?: string;
  fileId?: string;
};

export function CourseManager({
  courseId,
  lessons,
  fileNames,
  published,
  slug,
}: {
  courseId: string;
  lessons: AdminLesson[];
  fileNames: Record<string, string>;
  published: boolean;
  slug: string;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState<string | "new" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<AdminLesson[] | null>(null);
  const list = order ?? lessons;

  async function move(index: number, dir: -1 | 1) {
    const next = [...list];
    const target = index + dir;
    [next[index], next[target]] = [next[target], next[index]];
    setOrder(next);
    const res = await call(`/api/admin/courses/${courseId}/lessons-order`, {
      method: "PUT",
      body: { order: next.map((l) => l.id) },
    });
    if (!res.ok) {
      setError(res.error ?? "Could not reorder lessons.");
      setOrder(null);
      return;
    }
    setOrder(null);
    router.refresh();
  }

  function toValues(l: AdminLesson): LessonValues {
    return {
      id: l.id,
      title: l.title,
      kind: l.kind,
      body: l.body ?? "",
      fileId: l.fileId ?? null,
      fileName: l.fileId ? fileNames[l.fileId] ?? "Uploaded file" : null,
      durationMin: l.durationMin,
    };
  }

  const editingLesson = editing && editing !== "new" ? list.find((l) => l.id === editing) : undefined;

  return (
    <section aria-labelledby="lessons-title" className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h2 id="lessons-title" className="text-2xl font-bold">Lessons</h2>
          <p className={hint}>
            {list.length} {list.length === 1 ? "lesson" : "lessons"}.{" "}
            {published ? (
              <>Live at <a className="text-accent underline-offset-4 hover:underline" href={`/courses/${slug}`}>/courses/{slug}</a>.</>
            ) : (
              "Draft: hidden from visitors until you publish."
            )}
          </p>
        </div>
        {editing !== "new" && (
          <button type="button" onClick={() => setEditing("new")} className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink">
            <Plus className="size-4" aria-hidden /> Add lesson
          </button>
        )}
      </div>

      {error && <p role="alert" className="text-sm text-red-400">{error}</p>}

      {editing === "new" && (
        <LessonEditor courseId={courseId} onDone={() => setEditing(null)} />
      )}

      {list.length === 0 && editing !== "new" ? (
        <p className="rounded-3xl border border-dashed border-line p-10 text-center text-muted">No lessons yet. Add a written lesson, a PDF or a video.</p>
      ) : (
        <ol className="divide-y divide-line overflow-hidden rounded-3xl border border-line bg-surface">
          {list.map((l, i) =>
            editing === l.id && editingLesson ? (
              <li key={l.id} className="p-4">
                <LessonEditor courseId={courseId} initial={toValues(l)} onDone={() => setEditing(null)} />
              </li>
            ) : (
              <LessonRow
                key={l.id}
                courseId={courseId}
                index={i}
                total={list.length}
                lesson={l}
                onEdit={() => setEditing(l.id)}
                onMove={(dir) => move(i, dir)}
              />
            ),
          )}
        </ol>
      )}

      <p className={`${card} text-sm text-muted`}>
        Tip: PDFs open inside the lesson page. Videos use the browser player. Learners see a lesson only after enrolling.
        {" "}
        <button type="button" className={`${ghostBtn} ml-2 py-1`} onClick={() => router.refresh()}>Refresh</button>
      </p>
    </section>
  );
}
