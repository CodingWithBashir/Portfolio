"use client";

import { useId, useState, type FormEvent } from "react";
import { call } from "@/lib/client-api";

export function NewsletterForm() {
  const id = useId();
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email") ?? "");
    setState("sending");
    const res = await call("/api/newsletter", { method: "POST", body: { email } });
    if (res.ok) {
      setState("done");
      setMessage("You are subscribed. Thanks!");
    } else {
      setState("error");
      setMessage(res.error ?? "Could not subscribe. Please try again.");
    }
  }

  if (state === "done") {
    return <p role="status" className="text-sm text-accent">{message}</p>;
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-2" noValidate>
      <label htmlFor={`${id}-email`} className="text-sm font-semibold">Get new projects and courses by email</label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          id={`${id}-email`}
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          aria-describedby={state === "error" ? `${id}-err` : undefined}
          aria-invalid={state === "error"}
          className="min-w-0 flex-1 rounded-full border border-line bg-bg px-4 py-2.5 focus:border-accent focus:outline-none"
        />
        <button type="submit" disabled={state === "sending"} className="rounded-full bg-accent px-5 py-2.5 font-semibold text-accent-ink disabled:opacity-70">
          {state === "sending" ? "Subscribing…" : "Subscribe"}
        </button>
      </div>
      {state === "error" && <p id={`${id}-err`} role="alert" className="text-sm text-red-400">{message}</p>}
      <p className="text-xs text-muted">No spam. Unsubscribe with one click.</p>
    </form>
  );
}
