"use client";

import { useId, useState, type FormEvent } from "react";
import { Loader2, CheckCircle2 } from "lucide-react";

type Topic = "freelance" | "full-time" | "course" | "consulting" | "other";
type FieldErrors = Partial<Record<"name" | "email" | "topic" | "message" | "form", string>>;

const TOPICS: { value: Topic; label: string }[] = [
  { value: "freelance", label: "Freelance project" },
  { value: "full-time", label: "Full-time role" },
  { value: "consulting", label: "Technical consulting" },
  { value: "course", label: "Courses" },
  { value: "other", label: "Something else" },
];

export function ContactForm({ defaultTopic }: { defaultTopic?: Topic }) {
  const id = useId();
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [errors, setErrors] = useState<FieldErrors>({});

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    setErrors({});
    setStatus("sending");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        setStatus("sent");
        form.reset();
        return;
      }
      const body = (await res.json().catch(() => ({}))) as {
        error?: string;
        fields?: { field: string; message: string }[];
      };
      const next: FieldErrors = {};
      for (const f of body.fields ?? []) next[f.field as keyof FieldErrors] = f.message;
      next.form = next.form ?? body.error ?? "Something went wrong. Please try again.";
      setErrors(next);
      setStatus("idle");
    } catch {
      setErrors({ form: "Network error. Check your connection and try again." });
      setStatus("idle");
    }
  }

  if (status === "sent") {
    return (
      <div role="status" className="flex flex-col items-start gap-4 rounded-3xl border border-accent/50 bg-surface p-8">
        <CheckCircle2 className="size-10 text-accent" aria-hidden />
        <h2 className="text-2xl font-bold">Message sent</h2>
        <p className="text-muted">Thanks for reaching out. I usually reply within 24 hours.</p>
        <button type="button" onClick={() => setStatus("idle")} className="text-sm font-semibold text-accent underline underline-offset-4">
          Send another message
        </button>
      </div>
    );
  }

  const field = "w-full rounded-xl border border-line bg-bg px-4 py-3 text-fg placeholder:text-muted/70 focus:border-accent focus:outline-none aria-[invalid=true]:border-red-400";
  const label = "text-sm font-semibold";
  const err = "text-sm text-red-400";

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5 rounded-3xl border border-line bg-surface p-6 sm:p-8" aria-describedby={errors.form ? `${id}-form-error` : undefined}>
      {errors.form && (
        <p id={`${id}-form-error`} role="alert" className="rounded-xl border border-red-400/40 bg-red-400/10 p-3 text-sm text-red-300">
          {errors.form}
        </p>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="grid gap-2">
          <label htmlFor={`${id}-name`} className={label}>Name</label>
          <input id={`${id}-name`} name="name" autoComplete="name" className={field} aria-invalid={!!errors.name} aria-describedby={errors.name ? `${id}-name-err` : undefined} />
          {errors.name && <p id={`${id}-name-err`} className={err}>{errors.name}</p>}
        </div>
        <div className="grid gap-2">
          <label htmlFor={`${id}-email`} className={label}>Email</label>
          <input id={`${id}-email`} name="email" type="email" autoComplete="email" inputMode="email" className={field} aria-invalid={!!errors.email} aria-describedby={errors.email ? `${id}-email-err` : undefined} />
          {errors.email && <p id={`${id}-email-err`} className={err}>{errors.email}</p>}
        </div>
      </div>

      <fieldset className="grid gap-3">
        <legend className={`${label} mb-2`}>What is this about?</legend>
        <div className="flex flex-wrap gap-2">
          {TOPICS.map((t) => (
            <label key={t.value} className="cursor-pointer">
              <input type="radio" name="topic" value={t.value} defaultChecked={(defaultTopic ?? "freelance") === t.value} className="peer sr-only" />
              <span className="inline-block rounded-full border border-line px-4 py-2 text-sm text-muted transition-colors peer-checked:border-accent peer-checked:bg-accent peer-checked:font-semibold peer-checked:text-accent-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-accent hover:text-fg">
                {t.label}
              </span>
            </label>
          ))}
        </div>
        {errors.topic && <p className={err}>{errors.topic}</p>}
      </fieldset>

      <div className="grid gap-2">
        <label htmlFor={`${id}-message`} className={label}>Message</label>
        <textarea id={`${id}-message`} name="message" rows={6} className={field} placeholder="A few lines about your goals, timeline and budget." aria-invalid={!!errors.message} aria-describedby={`${id}-message-hint`+(errors.message ? ` ${id}-message-err` : "")} />
        <p id={`${id}-message-hint`} className="text-xs text-muted">At least 20 characters.</p>
        {errors.message && <p id={`${id}-message-err`} className={err}>{errors.message}</p>}
      </div>

      {/* Honeypot: hidden from people and assistive tech, bots tend to fill it in. */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor={`${id}-website`}>Leave this field empty</label>
        <input id={`${id}-website`} name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <button
        type="submit"
        disabled={status === "sending"}
        className="inline-flex items-center justify-center gap-2 rounded-full bg-accent px-6 py-3 font-semibold text-accent-ink transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70 sm:justify-self-start"
      >
        {status === "sending" && <Loader2 className="size-4 animate-spin" aria-hidden />}
        {status === "sending" ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
