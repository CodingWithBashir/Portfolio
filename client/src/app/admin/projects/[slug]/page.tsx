import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { apiGet } from "@/lib/server-api";
import type { Project } from "@/lib/types";
import { ProjectForm } from "@/components/admin/project-form";

export const metadata: Metadata = { title: "Edit project", robots: { index: false } };

export default async function EditProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { data } = await apiGet<{ projects: Project[] }>("/api/admin/projects");
  const project = data?.projects.find((p) => p.slug === slug);
  if (!project) notFound();
  return (
    <div className="space-y-6">
      <Link href="/admin/projects" className="text-sm text-muted hover:text-fg">← Projects</Link>
      <h1 className="text-3xl font-bold sm:text-4xl">{project.title}</h1>
      <ProjectForm initial={project} />
    </div>
  );
}
