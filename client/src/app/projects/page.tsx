import type { Metadata } from "next";
import Link from "next/link";
import { api } from "@/lib/api";
import { CATEGORY_LABELS, type Project } from "@/lib/types";
import { ProjectCard } from "@/components/project-card";
import { SectionHeading } from "@/components/section-heading";

export const metadata: Metadata = {
  title: "Work",
  description: "Selected web, mobile and AI projects, each with a problem, approach and outcome.",
  alternates: { canonical: "/projects" },
};

const CATEGORIES = Object.keys(CATEGORY_LABELS) as (Project["category"] | "all")[];

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const active = CATEGORIES.includes(category as Project["category"]) ? (category as Project["category"]) : "all";
  const { projects } = await api.projects(active);

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <SectionHeading eyebrow="Work" title="Projects">
        Each project links to a short case study: the problem, how I approached it, and what changed.
      </SectionHeading>

      <nav aria-label="Filter projects" className="mb-10 flex flex-wrap gap-2">
        {CATEGORIES.map((c) => {
          const isActive = c === active;
          return (
            <Link
              key={c}
              href={c === "all" ? "/projects" : `/projects?category=${c}`}
              aria-current={isActive ? "page" : undefined}
              className={`rounded-full border px-4 py-2 text-sm transition-colors ${
                isActive ? "border-accent bg-accent font-semibold text-accent-ink" : "border-line text-muted hover:border-accent hover:text-fg"
              }`}
            >
              {CATEGORY_LABELS[c]}
            </Link>
          );
        })}
      </nav>

      {projects.length === 0 ? (
        <p className="rounded-3xl border border-line bg-surface p-10 text-center text-muted">No projects in this category yet.</p>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {projects.map((p) => (
            <ProjectCard key={p.slug} project={p} />
          ))}
        </div>
      )}
    </div>
  );
}
