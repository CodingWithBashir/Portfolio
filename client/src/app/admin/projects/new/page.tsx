import type { Metadata } from "next";
import Link from "next/link";
import { ProjectForm } from "@/components/admin/project-form";

export const metadata: Metadata = { title: "New project", robots: { index: false } };

export default function NewProjectPage() {
  return (
    <div className="space-y-6">
      <Link href="/admin/projects" className="text-sm text-muted hover:text-fg">← Projects</Link>
      <h1 className="text-3xl font-bold sm:text-4xl">New project</h1>
      <ProjectForm />
    </div>
  );
}
