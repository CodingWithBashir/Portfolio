"use client";

import { useId, useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import type { Project, ProjectCategory } from "@/lib/types";
import { CATEGORY_LABELS, CATEGORY_ORDER } from "@/lib/types";
import { ProjectCard } from "./project-card";

export function ProjectExplorer({ projects }: { projects: Project[] }) {
  const id = useId();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<ProjectCategory | "all">("all");

  const categories = useMemo(() => {
    const present = new Set(projects.map((p) => p.category));
    return CATEGORY_ORDER.filter((c) => c === "all" || present.has(c));
  }, [projects]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      if (category !== "all" && p.category !== category) return false;
      if (!q) return true;
      const haystack = [p.title, p.summary, p.role, ...p.stack].join(" ").toLowerCase();
      return q.split(/\s+/).every((term) => haystack.includes(term));
    });
  }, [projects, query, category]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-2">
          {categories.map((c) => {
            const active = c === category;
            return (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                aria-pressed={active}
                className={`rounded-full border px-4 py-2 text-sm transition-colors ${active ? "border-accent bg-accent font-semibold text-accent-ink" : "border-line text-muted hover:border-accent hover:text-fg"}`}
              >
                {CATEGORY_LABELS[c]}
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-80">
          <label htmlFor={`${id}-q`} className="sr-only">Search projects</label>
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <input
            id={`${id}-q`}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, tech or role"
            className="w-full rounded-full border border-line bg-surface py-2.5 pl-11 pr-10 text-fg placeholder:text-muted focus:border-accent focus:outline-none"
          />
          {query && (
            <button type="button" onClick={() => setQuery("")} aria-label="Clear search" className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted hover:text-fg">
              <X className="size-4" aria-hidden />
            </button>
          )}
        </div>
      </div>

      <p role="status" aria-live="polite" className="text-sm text-muted">
        {results.length} {results.length === 1 ? "project" : "projects"}
      </p>

      {results.length === 0 ? (
        <p className="rounded-3xl border border-line bg-surface p-10 text-center text-muted">No projects match. Try a different search or filter.</p>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {results.map((p) => (
            <ProjectCard key={p.slug} project={p} />
          ))}
        </div>
      )}
    </div>
  );
}
