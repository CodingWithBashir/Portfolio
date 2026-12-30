"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { call } from "@/lib/client-api";
import { dangerBtn } from "./ui";

export function DeleteCourseButton({ id, title }: { id: string; title: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function remove() {
    if (!window.confirm(`Delete "${title}"? Enrolments and reviews for this course will be removed. Certificates stay valid.`)) return;
    setBusy(true);
    const res = await call(`/api/admin/courses/${id}`, { method: "DELETE" });
    if (!res.ok) {
      setBusy(false);
      setError(res.error ?? "Could not delete the course.");
      return;
    }
    router.push("/admin/courses");
    router.refresh();
  }

  return (
    <div className="space-y-2">
      <button type="button" onClick={remove} disabled={busy} className={dangerBtn}>
        {busy ? "Deleting…" : "Delete course"}
      </button>
      {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
    </div>
  );
}
