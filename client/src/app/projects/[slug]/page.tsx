import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { api } from "@/lib/server-api";
import { CATEGORY_LABELS } from "@/lib/types";

type Props = { params: Promise<{ slug: string }> };

async function load(slug: string) {
  try {
    const r = await api.project(slug);
    return r.data?.project ?? null;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = await load(slug);
  if (!project) return { title: "Project not found" };
  return {
    title: project.title,
    description: project.summary,
    alternates: { canonical: `/projects/${project.slug}` },
  };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const project = await load(slug);
  if (!project) notFound();

  return (
    <article className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <Link href="/projects" className="mb-10 inline-flex items-center gap-2 text-sm text-muted hover:text-fg">
        <ArrowLeft className="size-4" aria-hidden /> All projects
      </Link>

      <header className="space-y-6">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
          {CATEGORY_LABELS[project.category]} · {project.year}
        </p>
        <h1 className="text-4xl font-bold sm:text-6xl">{project.title}</h1>
        <p className="max-w-3xl text-xl text-muted">{project.summary}</p>
      </header>

      <dl className="mt-10 grid gap-4 rounded-3xl border border-line bg-surface p-6 sm:grid-cols-3">
        <div>
          <dt className="font-mono text-xs uppercase tracking-widest text-muted">My role</dt>
          <dd className="mt-1 font-semibold">{project.role}</dd>
        </div>
        <div>
          <dt className="font-mono text-xs uppercase tracking-widest text-muted">Year</dt>
          <dd className="mt-1 font-semibold">{project.year}</dd>
        </div>
        <div>
          <dt className="font-mono text-xs uppercase tracking-widest text-muted">Stack</dt>
          <dd className="mt-2 flex flex-wrap gap-2">
            {project.stack.map((s) => (
              <span key={s} className="rounded-full bg-surface-2 px-3 py-1 font-mono text-xs">{s}</span>
            ))}
          </dd>
        </div>
      </dl>

      <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_16rem]">
        <div className="space-y-12">
          <section aria-labelledby="problem" className="space-y-3">
            <h2 id="problem" className="text-2xl font-bold">The problem</h2>
            <p className="text-lg leading-relaxed text-muted">{project.caseStudy.problem}</p>
          </section>
          <section aria-labelledby="approach" className="space-y-3">
            <h2 id="approach" className="text-2xl font-bold">Approach</h2>
            <ol className="space-y-3">
              {project.caseStudy.approach.map((step, i) => (
                <li key={i} className="flex gap-4 rounded-2xl border border-line bg-surface p-5">
                  <span className="font-mono text-accent">{String(i + 1).padStart(2, "0")}</span>
                  <span className="text-muted">{step}</span>
                </li>
              ))}
            </ol>
          </section>
          <section aria-labelledby="outcome" className="space-y-3">
            <h2 id="outcome" className="text-2xl font-bold">Outcome</h2>
            <ul className="list-disc space-y-2 pl-5 text-muted">
              {project.caseStudy.outcome.map((o, i) => <li key={i}>{o}</li>)}
            </ul>
          </section>
        </div>

        <aside className="flex flex-col gap-3 lg:sticky lg:top-24 lg:self-start">
          {project.liveUrl && (
            <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-between rounded-full bg-accent px-5 py-3 font-semibold text-accent-ink">
              Live demo <ArrowUpRight className="size-4" aria-hidden />
            </a>
          )}
          {project.repoUrl && (
            <a href={project.repoUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-between rounded-full border border-line px-5 py-3 font-semibold hover:border-accent">
              Source code <ArrowUpRight className="size-4" aria-hidden />
            </a>
          )}
          <Link href="/contact?topic=consulting" className="inline-flex items-center justify-between rounded-full border border-line px-5 py-3 font-semibold hover:border-accent">
            Build something similar
          </Link>
        </aside>
      </div>
    </article>
  );
}
