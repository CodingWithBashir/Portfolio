import type { Metadata } from "next";
import Link from "next/link";
import { Star } from "lucide-react";
import { api } from "@/lib/server-api";
import { SectionHeading } from "@/components/section-heading";
import { CourseThumb } from "@/components/course-thumb";

export const metadata: Metadata = {
  title: "Courses",
  description: "Free, project-based courses with lessons, progress tracking and certificates.",
  alternates: { canonical: "/courses" },
};

export default async function CoursesPage() {
  const { courses } = await api.courses();
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <SectionHeading eyebrow="Learn" title="Free courses">
        Practical lessons with no paywall. Create a free account to track your progress and earn a verifiable certificate.
      </SectionHeading>

      {courses.length === 0 ? (
        <p className="rounded-3xl border border-line bg-surface p-10 text-center text-muted">New courses are on the way.</p>
      ) : (
        <ul className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {courses.map((c) => (
            <li key={c.slug} className="group relative flex flex-col overflow-hidden rounded-3xl border border-line bg-surface transition-colors hover:border-accent/60">
              <CourseThumb src={c.thumbnailUrl} title={c.title} />
              <div className="flex flex-1 flex-col gap-3 p-6">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-accent">{c.track} · {c.level}</span>
                  <span className="rounded-full border border-accent/50 px-3 py-1 font-mono text-xs text-accent">Free</span>
                </div>
                <h2 className="text-xl font-bold">
                  <Link href={`/courses/${c.slug}`} className="after:absolute after:inset-0 after:content-['']">{c.title}</Link>
                </h2>
                <p className="text-sm text-muted">{c.summary}</p>
                <p className="mt-auto flex items-center gap-3 pt-2 font-mono text-xs text-muted">
                  <span>{c.lessonCount} lessons</span>
                  <span aria-hidden>·</span>
                  <span>{c.totalMinutes} min</span>
                  {c.rating !== null && (
                    <>
                      <span aria-hidden>·</span>
                      <span className="inline-flex items-center gap-1">
                        <Star className="size-3.5 fill-accent text-accent" aria-hidden />
                        {c.rating} ({c.reviewCount})
                      </span>
                    </>
                  )}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
