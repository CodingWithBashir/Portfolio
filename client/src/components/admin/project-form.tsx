"use client";

import { useId, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { call } from "@/lib/client-api";
import type { Project } from "@/lib/types";
import { CATEGORY_LABELS } from "@/lib/types";
import { card, dangerBtn, hint, input, label, primaryBtn } from "./ui";

const CATEGORIES = ["web", "mobile", "ai", "saas", "desktop", "school"] as const;
const ACCENTS = ["lime", "sky", "amber", "rose"] as const;

type Values = {
  title: string;
  summary: string;
  category: (typeof CATEGORIES)[number];
  year: number;
  role: string;
  stack: string;
  featured: boolean;
  published: boolean;
  liveUrl: string;
  repoUrl: string;
  accent: (typeof ACCENTS)[number];
  problem: string;
  approach: string;
  outcome: string;
};

const toValues = (p: Project): Values => ({
  title: p.title,
  summary: p.summary,
  category: p.category as Values["category"],
  year: p.year,
  role: p.role,
  stack: p.stack.join(", "),
  featured: p.featured,
  published: p.published,
  liveUrl: p.liveUrl ?? "",
  repoUrl: p.repoUrl ?? "",
  accent: p.accent,
  problem: p.caseStudy.problem,
  approach: p.caseStudy.approach.join("\n"),
  outcome: p.caseStudy.outcome.join("\n"),
});

const blank: Values = {
  title: "",
  summary: "",
  category: "web",
  year: new Date().getFullYear(),
  role: "Developer",
  stack: "",
  featured: false,
  published: true,
  liveUrl: "",
  repoUrl: "",
  accent: "lime",
  problem: "",
  approach: "",
  outcome: "",
};

const lines = (s: string) => s.split("\n").map((x) => x.trim()).filter(Boolean);

export function ProjectForm({ initial }: { initial?: Project }) {
  const id = useId();
  const router = useRouter();
  const [v, setV] = useState<Values>(initial ? toValues(initial) : blank);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const set = <K extends keyof Values>(k: K, val: Values[K]) => setV((s) => ({ ...s, [k]: val }));

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSaved(false);
    const body = {
      title: v.title,
      summary: v.summary,
      category: v.category,
      year: Number(v.year),
      role: v.role,
      stack: v.stack.split(",").map((s) => s.trim()).filter(Boolean),
      featured: v.featured,
      published: v.published,
      liveUrl: v.liveUrl.trim(),
      repoUrl: v.repoUrl.trim(),
      accent: v.accent,
      caseStudy: { problem: v.problem, approach: lines(v.approach), outcome: lines(v.outcome) },
    };
    const res = initial
      ? await call<{ project: Project }>(`/api/admin/projects/${initial.slug}`, { method: "PUT", body })
      : await call<{ project: Project }>("/api/admin/projects", { method: "POST", body });
    setSaving(false);
    if (!res.ok) {
      setError(res.error ?? "Could not save the project.");
      return;
    }
    if (initial) {
      setSaved(true);
      router.refresh();
    } else {
      router.push(`/admin/projects/${res.data.project.slug}`);
      router.refresh();
    }
  }

  async function remove() {
    if (!initial || !window.confirm(`Delete "${initial.title}"? This cannot be undone.`)) return;
    const res = await call(`/api/admin/projects/${initial.slug}`, { method: "DELETE" });
    if (!res.ok) {
      setError(res.error ?? "Could not delete.");
      return;
    }
    router.push("/admin/projects");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      {error && <p role="alert" className="rounded-xl border border-red-400/40 bg-red-400/10 p-3 text-sm text-red-300">{error}</p>}
      {saved && <p role="status" className="text-sm text-accent">Saved.</p>}

      <section className={`${card} grid gap-5 sm:grid-cols-2`} aria-labelledby={`${id}-basics`}>
        <h2 id={`${id}-basics`} className="text-lg font-bold sm:col-span-2">Basics</h2>
        <div className="grid gap-2 sm:col-span-2">
          <label htmlFor={`${id}-title`} className={label}>Title</label>
          <input id={`${id}-title`} className={input} required minLength={2} value={v.title} onChange={(e) => set("title", e.target.value)} />
        </div>
        <div className="grid gap-2 sm:col-span-2">
          <label htmlFor={`${id}-summary`} className={label}>One-line summary</label>
          <textarea id={`${id}-summary`} rows={2} className={input} required minLength={10} maxLength={300} value={v.summary} onChange={(e) => set("summary", e.target.value)} />
        </div>
        <div className="grid gap-2">
          <label htmlFor={`${id}-cat`} className={label}>Category</label>
          <select id={`${id}-cat`} className={input} value={v.category} onChange={(e) => set("category", e.target.value as Values["category"])}>
            {CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>)}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="grid gap-2">
            <label htmlFor={`${id}-year`} className={label}>Year</label>
            <input id={`${id}-year`} type="number" min={2000} max={2100} className={input} value={v.year} onChange={(e) => set("year", Number(e.target.value))} />
          </div>
          <div className="grid gap-2">
            <label htmlFor={`${id}-accent`} className={label}>Accent</label>
            <select id={`${id}-accent`} className={input} value={v.accent} onChange={(e) => set("accent", e.target.value as Values["accent"])}>
              {ACCENTS.map((a) => <option key={a}>{a}</option>)}
            </select>
          </div>
        </div>
        <div className="grid gap-2">
          <label htmlFor={`${id}-role`} className={label}>My role</label>
          <input id={`${id}-role`} className={input} required value={v.role} onChange={(e) => set("role", e.target.value)} />
        </div>
        <div className="grid gap-2">
          <label htmlFor={`${id}-stack`} className={label}>Tech stack</label>
          <input id={`${id}-stack`} className={input} placeholder="Next.js, Node.js, PostgreSQL" value={v.stack} onChange={(e) => set("stack", e.target.value)} />
          <p className={hint}>Separate with commas.</p>
        </div>
        <div className="grid gap-2">
          <label htmlFor={`${id}-live`} className={label}>Live demo URL</label>
          <input id={`${id}-live`} type="url" className={input} placeholder="https://" value={v.liveUrl} onChange={(e) => set("liveUrl", e.target.value)} />
        </div>
        <div className="grid gap-2">
          <label htmlFor={`${id}-repo`} className={label}>Repository URL</label>
          <input id={`${id}-repo`} type="url" className={input} placeholder="https://github.com/…" value={v.repoUrl} onChange={(e) => set("repoUrl", e.target.value)} />
        </div>
        <div className="flex flex-wrap gap-6 sm:col-span-2">
          <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" className="size-4 accent-[var(--accent)]" checked={v.featured} onChange={(e) => set("featured", e.target.checked)} /> Featured on homepage</label>
          <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" className="size-4 accent-[var(--accent)]" checked={v.published} onChange={(e) => set("published", e.target.checked)} /> Published</label>
        </div>
      </section>

      <section className={`${card} grid gap-5`} aria-labelledby={`${id}-case`}>
        <h2 id={`${id}-case`} className="text-lg font-bold">Case study</h2>
        <div className="grid gap-2">
          <label htmlFor={`${id}-problem`} className={label}>The problem</label>
          <textarea id={`${id}-problem`} rows={3} className={input} value={v.problem} onChange={(e) => set("problem", e.target.value)} />
        </div>
        <div className="grid gap-2">
          <label htmlFor={`${id}-approach`} className={label}>Approach</label>
          <textarea id={`${id}-approach`} rows={4} className={input} value={v.approach} onChange={(e) => set("approach", e.target.value)} />
          <p className={hint}>One step per line.</p>
        </div>
        <div className="grid gap-2">
          <label htmlFor={`${id}-outcome`} className={label}>Outcome</label>
          <textarea id={`${id}-outcome`} rows={3} className={input} value={v.outcome} onChange={(e) => set("outcome", e.target.value)} />
          <p className={hint}>One result per line. Only state numbers you can back up.</p>
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={saving} className={primaryBtn}>{saving ? "Saving…" : initial ? "Save project" : "Create project"}</button>
        {initial && <button type="button" onClick={remove} className={dangerBtn}>Delete project</button>}
      </div>
    </form>
  );
}
