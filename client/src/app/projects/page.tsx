import type { Metadata } from "next";
import { api } from "@/lib/server-api";
import { SectionHeading } from "@/components/section-heading";
import { ProjectExplorer } from "@/components/project-explorer";

export const metadata: Metadata = {
  title: "Work",
  description: "Projects in AI, web, mobile and desktop, with a short case study for each.",
  alternates: { canonical: "/projects" },
};

export default async function ProjectsPage() {
  const { projects } = await api.projects();
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <SectionHeading eyebrow="Work" title="Projects">
        Each project has a short case study: the problem, how I approached it, and what changed. Source code is on GitHub.
      </SectionHeading>
      <ProjectExplorer projects={projects} />
    </div>
  );
}
