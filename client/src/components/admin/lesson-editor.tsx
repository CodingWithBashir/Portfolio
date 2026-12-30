"use client";

import { useId, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, Pencil, Trash2 } from "lucide-react";
import { call } from "@/lib/client-api";
import { card, dangerBtn, ghostBtn, hint, input, label, primaryBtn } from "./ui";
import { FileUpload, type UploadedFile } from "./file-upload";

export type LessonValues = {
  id?: string;
  title: string;
  kind: "text" | "file" | "video";
  body: string;
  fileId: string | null;
  fileName?: string | null;
  durationMin: number;
};

const empty: LessonValues = { title: "", kind: "text", body: "", fileId: null, durationMin: 10 };

/** Add or edit a lesson. Supports plain text, PDFs and video uploads. */
export function LessonEditor({
  courseId,
  initial,
  onDone,
}: {
  courseId: string;
  initial?: LessonValues;
  onDone?: () => void;
}) {
  const id = useId();
  const router = useRouter();
  const [v, setV] = useState<LessonValues>(initial ?? empty);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = <K extends keyof LessonValues>(key: K, value: LessonValues[K]) => setV((s) => ({ ...s, [key]: value }));

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const body = {
      title: v.title,
      kind: v.kind,
      body: v.kind === "text" ? v.body : undefined,
      fileId: v.kind === "text" ? null : v.fileId,
      durationMin: Number(v.durationMin),
    };
    const url = v.id ? `/api/admin/courses/${courseId}/lessons/${v.id}` : `/api/admin/courses/${courseId}/lessons`;
    const res = await call(url, { method: v.id ? "PUT" : "POST", body });
    setSaving(false);
    if (!res.ok) {
      setError(res.error ?? "Could not save the lesson.");
      return;
    }
    if (!v.id) setV(empty);
    onDone?.();
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} noValidate className={`${card} grid gap-5`}>
      {error && <p role="alert" className="rounded-xl border border-red-400/40 bg-red-400/10 p-3 text-sm text-red-300">{error}</p>}
      <div className="grid gap-5 sm:grid-cols-[1fr_auto]">
        <div className="grid gap-2">
          <label htmlFor={`${id}-title`} className={label}>Lesson title</label>
          <input id={`${id}-title`} className={input} required minLength={2} value={v.title} onChange={(e) => set("title", e.target.value)} />
        </div>
        <div className="grid gap-2">
          <label htmlFor={`${id}-min`} className={label}>Minutes</label>
          <input id={`${id}-min`} type="number" min={1} max={600} className={`${input} sm:w-28`} value={v.durationMin} onChange={(e) => set("durationMin", Number(e.target.value))} />
        </div>
      </div>

      <fieldset className="grid gap-2">
        <legend className={`${label} mb-2`}>Lesson type</legend>
        <div className="flex flex-wrap gap-2">
          {(["text", "file", "video"] as const).map((k) => (
            <label key={k} className="cursor-pointer">
              <input type="radio" name={`${id}-kind`} value={k} checked={v.kind === k} onChange={() => set("kind", k)} className="peer sr-only" />
              <span className="inline-block rounded-full border border-line px-4 py-2 text-sm text-muted peer-checked:border-accent peer-checked:bg-accent peer-checked:font-semibold peer-checked:text-accent-ink peer-focus-visible:outline-2 peer-focus-visible:outline-accent">
                {k === "text" ? "Written lesson" : k === "file" ? "PDF" : "Video"}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {v.kind === "text" ? (
        <div className="grid gap-2">
          <label htmlFor={`${id}-body`} className={label}>Lesson text</label>
          <textarea id={`${id}-body`} rows={10} className={input} value={v.body} onChange={(e) => set("body", e.target.value)} placeholder="Write the lesson. Blank lines start a new paragraph." />
          <p className={hint}>Plain text. Blank lines become paragraphs. HTML is not rendered, which keeps the site safe.</p>
        </div>
      ) : (
        <FileUpload
          purpose="lesson"
          label={v.kind === "file" ? "PDF file (up to 500 MB)" : "Video file, MP4 or WebM (up to 500 MB)"}
          current={v.fileId ? { name: v.fileName ?? "Uploaded file", url: "" } : null}
          onUploaded={(f: UploadedFile) => setV((s) => ({ ...s, fileId: f.id, fileName: f.name }))}
          onRemove={() => setV((s) => ({ ...s, fileId: null, fileName: null }))}
        />
      )}

      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={saving} className={primaryBtn}>
          {saving ? "Saving…" : v.id ? "Save lesson" : "Add lesson"}
        </button>
        {onDone && (
          <button type="button" onClick={onDone} className={ghostBtn}>Cancel</button>
        )}
      </div>
    </form>
  );
}

/** A row in the lesson list with move, edit and delete controls. */
export function LessonRow({
  courseId,
  index,
  total,
  lesson,
  onEdit,
  onMove,
}: {
  courseId: string;
  index: number;
  total: number;
  lesson: { id: string; title: string; kind: string; durationMin: number };
  onEdit: () => void;
  onMove: (dir: -1 | 1) => void;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function remove() {
    if (!window.confirm(`Delete "${lesson.title}"? Learners lose access to it.`)) return;
    setBusy(true);
    const res = await call(`/api/admin/courses/${courseId}/lessons/${lesson.id}`, { method: "DELETE" });
    setBusy(false);
    if (!res.ok) {
      setError(res.error ?? "Could not delete.");
      return;
    }
    router.refresh();
  }

  const kindLabel = lesson.kind === "text" ? "Written" : lesson.kind === "file" ? "PDF" : "Video";

  return (
    <li className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center">
      <span className="font-mono text-xs text-muted sm:w-8">{String(index + 1).padStart(2, "0")}</span>
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{lesson.title}</p>
        <p className="font-mono text-xs text-muted">{kindLabel} · {lesson.durationMin} min</p>
        {error && <p role="alert" className="text-xs text-red-400">{error}</p>}
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" aria-label={`Move ${lesson.title} up`} disabled={index === 0 || busy} onClick={() => onMove(-1)} className={`${ghostBtn} px-3`}><ArrowUp className="size-4" aria-hidden /></button>
        <button type="button" aria-label={`Move ${lesson.title} down`} disabled={index === total - 1 || busy} onClick={() => onMove(1)} className={`${ghostBtn} px-3`}><ArrowDown className="size-4" aria-hidden /></button>
        <button type="button" onClick={onEdit} disabled={busy} className={ghostBtn}><Pencil className="size-4" aria-hidden /> Edit</button>
        <button type="button" onClick={remove} disabled={busy} className={dangerBtn}><Trash2 className="size-4" aria-hidden /> Delete</button>
      </div>
    </li>
  );
}
