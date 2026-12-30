import type { Metadata } from "next";
import Link from "next/link";
import { apiGet } from "@/lib/server-api";
import type { Project } from "@/lib/types";
import { primaryBtn } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Manage projects", robots: { index: false } };

export default async function AdminProjectsPage() {
  const { data } = await apiGet<{ projects: Project[] }>("/api/admin/projects");
  const projects = data?.projects ?? [];
  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold sm:text-4xl">Projects</h1>
          <p className="text-muted">Add, edit and feature the work shown on your site.</p>
        </div>
        <Link href="/admin/projects/new" className={primaryBtn}>New project</Link>
      </header>
      <ul className="divide-y divide-line overflow-hidden rounded-3xl border border-line bg-surface">
        {projects.map((p) => (
          <li key={p.slug} className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="font-semibold">{p.title}</p>
              <p className="truncate text-sm text-muted">{p.summary}</p>
            </div>
            <div className="flex shrink-0 items-center gap-3 font-mono text-xs">
              {p.featured && <span className="rounded-full bg-accent/15 px-3 py-1 text-accent">Featured</span>}
              <span className={`rounded-full px-3 py-1 ${p.published ? "bg-surface-2" : "bg-red-400/15 text-red-300"}`}>{p.published ? "Published" : "Hidden"}</span>
              <Link href={`/admin/projects/${p.slug}`} className="font-semibold text-accent underline-offset-4 hover:underline">Edit</Link>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
