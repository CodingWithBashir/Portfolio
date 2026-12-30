"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { call } from "@/lib/client-api";
import { dangerBtn, ghostBtn } from "./ui";

export type InboxMessage = { id: string; name: string; email: string; topic: string; message: string; receivedAt: string; read: boolean };

export function InboxList({ messages }: { messages: InboxMessage[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function act(id: string, fn: () => Promise<{ ok: boolean; error?: string }>) {
    setBusy(id);
    setError(null);
    const res = await fn();
    setBusy(null);
    if (!res.ok) {
      setError(res.error ?? "Something went wrong.");
      return;
    }
    router.refresh();
  }

  if (messages.length === 0) {
    return <p className="rounded-3xl border border-dashed border-line p-10 text-center text-muted">No messages yet.</p>;
  }

  return (
    <div className="space-y-4">
      {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
      <ul className="space-y-4">
        {messages.map((m) => (
          <li key={m.id} className={`rounded-3xl border bg-surface p-6 ${m.read ? "border-line" : "border-accent/60"}`}>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="font-semibold">
                  {!m.read && <span className="mr-2 inline-block size-2 rounded-full bg-accent align-middle" aria-label="Unread" />}
                  {m.name}
                </p>
                <p className="text-sm text-muted">
                  <a className="underline-offset-4 hover:underline" href={`mailto:${m.email}?subject=${encodeURIComponent("Re: your message")}`}>{m.email}</a>
                  {" · "}{m.topic}{" · "}{new Date(m.receivedAt).toLocaleString("en-GB", { timeZone: "Africa/Kigali" })}
                </p>
              </div>
              <div className="flex gap-2">
                <button type="button" disabled={busy === m.id} className={ghostBtn} onClick={() => act(m.id, () => call(`/api/admin/messages/${m.id}`, { method: "PATCH", body: { read: !m.read } }))}>
                  Mark {m.read ? "unread" : "read"}
                </button>
                <button
                  type="button"
                  disabled={busy === m.id}
                  className={dangerBtn}
                  onClick={() => {
                    if (window.confirm("Delete this message?")) act(m.id, () => call(`/api/admin/messages/${m.id}`, { method: "DELETE" }));
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
            <p className="mt-4 whitespace-pre-line text-muted">{m.message}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
