"use client";

import { useId, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { call } from "@/lib/client-api";
import { card, input, label, primaryBtn, hint } from "./ui";
import { FileUpload, type UploadedFile } from "./file-upload";

export type CourseFormValues = {
  id?: string;
  title: string;
  slug: string;
  summary: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  track: string;
  published: boolean;
  thumbnailFileId: string | null;
  thumbnailUrl?: string | null;
  thumbnailName?: string | null;
};

export function CourseForm({ initial }: { initial?: CourseFormValues }) {
  const id = useId();
  const router = useRouter();
  const [values, setValues] = useState<CourseFormValues>(
    initial ?? { title: "", slug: "", summary: "", level: "Beginner", track: "", published: false, thumbnailFileId: null },
  );
  const [thumb, setThumb] = useState<{ id: string; name: string } | null>(
    initial?.thumbnailFileId ? { id: initial.thumbnailFileId, name: initial.thumbnailName ?? "Thumbnail" } : null,
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);

  const set = <K extends keyof CourseFormValues>(key: K, value: CourseFormValues[K]) =>
    setValues((v) => ({ ...v, [key]: value }));

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSaved(null);
    const body = {
      title: values.title,
      slug: values.slug || undefined,
      summary: values.summary,
      level: values.level,
      track: values.track,
      published: values.published,
      thumbnailFileId: thumb?.id ?? null,
    };
    const res = initial?.id
      ? await call<{ course: { id: string } }>(`/api/admin/courses/${initial.id}`, { method: "PUT", body })
      : await call<{ course: { id: string } }>("/api/admin/courses", { method: "POST", body });
    setSaving(false);
    if (!res.ok) {
      setError(res.error ?? "Could not save the course.");
      return;
    }
    if (initial?.id) {
      setSaved("Saved.");
      router.refresh();
    } else {
      router.push(`/admin/courses/${res.data.course.id}`);
      router.refresh();
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className={`${card} grid gap-6`}>
      {error && <p role="alert" className="rounded-xl border border-red-400/40 bg-red-400/10 p-3 text-sm text-red-300">{error}</p>}
      {saved && <p role="status" className="text-sm text-accent">{saved}</p>}

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="grid gap-2 sm:col-span-2">
          <label htmlFor={`${id}-title`} className={label}>Course title</label>
          <input id={`${id}-title`} className={input} required minLength={3} value={values.title} onChange={(e) => set("title", e.target.value)} />
        </div>
        <div className="grid gap-2">
          <label htmlFor={`${id}-track`} className={label}>Track</label>
          <input id={`${id}-track`} className={input} placeholder="e.g. Frontend, AI / ML" required value={values.track} onChange={(e) => set("track", e.target.value)} />
        </div>
        <div className="grid gap-2">
          <label htmlFor={`${id}-level`} className={label}>Level</label>
          <select id={`${id}-level`} className={input} value={values.level} onChange={(e) => set("level", e.target.value as CourseFormValues["level"])}>
            <option>Beginner</option>
            <option>Intermediate</option>
            <option>Advanced</option>
          </select>
        </div>
        <div className="grid gap-2 sm:col-span-2">
          <label htmlFor={`${id}-summary`} className={label}>Summary</label>
          <textarea id={`${id}-summary`} rows={3} className={input} required minLength={10} maxLength={300} value={values.summary} onChange={(e) => set("summary", e.target.value)} />
          <p className={hint}>Shown on course cards. Up to 300 characters.</p>
        </div>
        {!initial?.id && (
          <div className="grid gap-2 sm:col-span-2">
            <label htmlFor={`${id}-slug`} className={label}>URL name (optional)</label>
            <input id={`${id}-slug`} className={input} placeholder="generated from the title if empty" value={values.slug} onChange={(e) => set("slug", e.target.value)} />
          </div>
        )}
      </div>

      <FileUpload
        purpose="thumbnail"
        label="Cover image (PNG, JPG or WebP)"
        current={thumb ? { name: thumb.name, url: "" } : null}
        onUploaded={(f: UploadedFile) => setThumb({ id: f.id, name: f.name })}
        onRemove={() => setThumb(null)}
      />

      <fieldset className="flex items-center gap-3">
        <input id={`${id}-pub`} type="checkbox" className="size-5 accent-[var(--accent)]" checked={values.published} onChange={(e) => set("published", e.target.checked)} />
        <label htmlFor={`${id}-pub`} className="font-semibold">Published (visible to everyone)</label>
      </fieldset>

      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={saving} className={primaryBtn}>
          {saving ? "Saving…" : initial?.id ? "Save changes" : "Create course"}
        </button>
      </div>
    </form>
  );
}
