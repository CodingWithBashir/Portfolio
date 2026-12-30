import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/lib/types";
import { CATEGORY_LABELS } from "@/lib/types";

const ACCENTS: Record<Project["accent"], string> = {
  lime: "from-[#c8ff3d]/30 to-transparent",
  sky: "from-[#5ec8ff]/30 to-transparent",
  amber: "from-[#ffb84d]/30 to-transparent",
  rose: "from-[#ff6b8a]/30 to-transparent",
};

export function ProjectCard({ project, large = false }: { project: Project; large?: boolean }) {
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-surface transition-colors hover:border-accent/60">
      <div
        aria-hidden
        className={`relative flex items-end justify-between bg-gradient-to-br ${ACCENTS[project.accent]} p-6 ${
          large ? "min-h-56" : "min-h-40"
        }`}
      >
        <span className="font-mono text-6xl font-bold text-fg/10">
          {project.title.replace(/^Sample:\s*/, "").charAt(0)}
        </span>
        <span className="rounded-full border border-line bg-bg/70 px-3 py-1 font-mono text-xs text-fg backdrop-blur-sm">
          {CATEGORY_LABELS[project.category]} · {project.year}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-4 p-6">
        <div className="space-y-2">
          <h3 className="text-xl font-semibold">
            <Link href={`/projects/${project.slug}`} className="after:absolute after:inset-0 after:content-['']">
              {project.title}
            </Link>
          </h3>
          <p className="text-muted">{project.summary}</p>
        </div>

        <ul className="mt-auto flex flex-wrap gap-2" aria-label="Tech stack">
          {project.stack.map((s) => (
            <li key={s} className="rounded-full bg-surface-2 px-3 py-1 font-mono text-xs text-muted">
              {s}
            </li>
          ))}
        </ul>

        <span className="inline-flex items-center gap-1 text-sm font-semibold text-accent">
          Read case study <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
        </span>
      </div>
    </article>
  );
}
