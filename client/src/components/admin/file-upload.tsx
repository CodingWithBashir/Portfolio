"use client";

import { useId, useState } from "react";
import { call } from "@/lib/client-api";
import { ghostBtn, hint } from "./ui";

export type UploadedFile = { id: string; name: string; mime: string; size: number; url: string };

const ACCEPT: Record<"thumbnail" | "lesson", string> = {
  thumbnail: "image/png,image/jpeg,image/webp",
  lesson: "application/pdf,video/mp4,video/webm",
};

export function FileUpload({
  purpose,
  current,
  onUploaded,
  onRemove,
  label,
}: {
  purpose: "thumbnail" | "lesson";
  current?: { name: string; url: string } | null;
  onUploaded: (file: UploadedFile) => void;
  onRemove?: () => void;
  label: string;
}) {
  const id = useId();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [progressNote, setProgressNote] = useState<string | null>(null);

  async function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setProgressNote(`Uploading ${file.name} (${formatBytes(file.size)})…`);
    setBusy(true);
    const form = new FormData();
    form.append("file", file);
    form.append("purpose", purpose);
    const res = await call<{ file: UploadedFile }>("/api/admin/upload", { method: "POST", form });
    setBusy(false);
    e.target.value = "";
    if (!res.ok) {
      setProgressNote(null);
      setError(res.error ?? "Upload failed.");
      return;
    }
    setProgressNote(`Uploaded ${res.data.file.name}.`);
    onUploaded(res.data.file);
  }

  return (
    <div className="grid gap-2">
      <label htmlFor={id} className="text-sm font-semibold">{label}</label>
      <input
        id={id}
        type="file"
        accept={ACCEPT[purpose]}
        onChange={onChange}
        disabled={busy}
        className="block w-full text-sm text-muted file:mr-4 file:rounded-full file:border-0 file:bg-accent file:px-4 file:py-2 file:font-semibold file:text-accent-ink hover:file:opacity-90 disabled:opacity-60"
      />
      {current && <p className={hint}>Current: {current.name}</p>}
      {progressNote && <p role="status" className="text-sm text-muted">{progressNote}</p>}
      {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
      {current && onRemove && (
        <button type="button" className={`${ghostBtn} justify-self-start`} onClick={onRemove}>
          Remove file
        </button>
      )}
    </div>
  );
}

export function formatBytes(n: number) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}
