import type { Metadata } from "next";
import Link from "next/link";
import { api } from "@/lib/api";
import { SectionHeading } from "@/components/section-heading";

export const metadata: Metadata = {
  title: "Courses",
  description: "Free, project-based courses in web development, React and machine learning.",
  alternates: { canonical: "/courses" },
};

export default async function CoursesPage() {
  const { courses } = await api.courses();
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <SectionHeading eyebrow="Learn" title="Free courses">
        Practical, project-based lessons. Every course is free, with no paywall and no card required.
      </SectionHeading>

      <ul className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {courses.map((c) => (
          <li key={c.slug} className="flex flex-col gap-4 rounded-3xl border border-line bg-surface p-6 sm:p-8">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs text-accent">{c.track}</span>
              <span className="rounded-full border border-accent/50 px-3 py-1 font-mono text-xs text-accent">Free</span>
            </div>
            <h2 className="text-2xl font-bold">{c.title}</h2>
            <p className="text-muted">{c.summary}</p>
            <dl className="mt-auto grid grid-cols-3 gap-3 border-t border-line pt-4 text-sm">
              <div><dt className="text-xs text-muted">Level</dt><dd>{c.level}</dd></div>
              <div><dt className="text-xs text-muted">Lessons</dt><dd>{c.lessons}</dd></div>
              <div><dt className="text-xs text-muted">Time</dt><dd>{c.durationHours}h</dd></div>
            </dl>
            <Link href={`/contact?topic=course`} className="text-sm font-semibold text-accent underline-offset-4 hover:underline">
              Ask about this course →
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
