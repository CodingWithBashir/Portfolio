import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { apiGet, getMe } from "@/lib/server-api";
import { LessonPlayer } from "@/components/lesson-player";

export const metadata: Metadata = { robots: { index: false } };

type Props = { params: Promise<{ slug: string; lessonId: string }> };

type Learn = {
  course: {
    slug: string;
    title: string;
    lessons: { id: string; title: string; kind: "text" | "file" | "video"; durationMin: number; body: string | null; fileUrl: string | null }[];
  };
  completedLessonIds: string[];
};

export default async function LessonPage({ params }: Props) {
  const { slug, lessonId } = await params;
  const me = await getMe();
  if (!me) redirect(`/login?next=/courses/${slug}/lessons/${lessonId}`);

  const r = await apiGet<Learn>(`/api/courses/${encodeURIComponent(slug)}/learn`);
  if (r.status === 403) redirect(`/courses/${slug}`);
  if (!r.data) notFound();

  const { course, completedLessonIds } = r.data;
  const index = course.lessons.findIndex((l) => l.id === lessonId);
  if (index === -1) notFound();
  const lesson = course.lessons[index];
  const prev = course.lessons[index - 1];
  const next = course.lessons[index + 1];

  return (
    <div className="mx-auto grid max-w-7xl gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[18rem_1fr] lg:px-8">
      <aside aria-label="Course lessons" className="lg:sticky lg:top-24 lg:self-start">
        <Link href={`/courses/${course.slug}`} className="text-sm text-muted hover:text-fg">← {course.title}</Link>
        <ol className="mt-4 space-y-1">
          {course.lessons.map((l, i) => {
            const isDone = completedLessonIds.includes(l.id);
            const active = l.id === lesson.id;
            return (
              <li key={l.id}>
                <Link
                  href={`/courses/${course.slug}/lessons/${l.id}`}
                  aria-current={active ? "step" : undefined}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors ${active ? "bg-surface-2 font-semibold text-fg" : "text-muted hover:text-fg"}`}
                >
                  <span className={`flex size-6 shrink-0 items-center justify-center rounded-full border font-mono text-xs ${isDone ? "border-accent bg-accent text-accent-ink" : "border-line"}`}>
                    {isDone ? "✓" : i + 1}
                  </span>
                  <span className="flex-1">{l.title}</span>
                </Link>
              </li>
            );
          })}
        </ol>
      </aside>

      <LessonPlayer
        courseSlug={course.slug}
        lesson={lesson}
        done={completedLessonIds.includes(lesson.id)}
        prevHref={prev ? `/courses/${course.slug}/lessons/${prev.id}` : null}
        nextHref={next ? `/courses/${course.slug}/lessons/${next.id}` : null}
      />
    </div>
  );
}
