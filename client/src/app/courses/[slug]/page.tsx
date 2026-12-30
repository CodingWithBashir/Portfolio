import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Clock, Lock, PlayCircle, Star } from "lucide-react";
import { apiGet } from "@/lib/server-api";
import { getMe } from "@/lib/server-api";
import { EnrollButton } from "@/components/enroll-button";
import { ReviewForm } from "@/components/review-form";
import { CourseThumb } from "@/components/course-thumb";

type Props = { params: Promise<{ slug: string }> };

type CourseDetail = {
  course: {
    slug: string;
    title: string;
    summary: string;
    level: string;
    track: string;
    lessonCount: number;
    totalMinutes: number;
    thumbnailUrl: string | null;
    rating: number | null;
    reviewCount: number;
    lessons: { id: string; title: string; kind: string; durationMin: number }[];
  };
  reviews: { id: string; authorName: string; rating: number; body: string; createdAt: string }[];
  me: null | {
    enrolled: boolean;
    completedLessonIds: string[];
    completedAt: string | null;
    myReview: { rating: number; body: string } | null;
  };
};

async function load(slug: string) {
  const r = await apiGet<CourseDetail>(`/api/courses/${encodeURIComponent(slug)}`);
  return r.data;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const data = await load(slug);
  if (!data) return { title: "Course not found" };
  return {
    title: data.course.title,
    description: data.course.summary,
    alternates: { canonical: `/courses/${data.course.slug}` },
  };
}

export default async function CourseDetailPage({ params }: Props) {
  const { slug } = await params;
  const [data, me] = await Promise.all([load(slug), getMe()]);
  if (!data) notFound();

  const { course, reviews, me: progress } = data;
  const enrolled = !!progress?.enrolled;
  const done = new Set(progress?.completedLessonIds ?? []);
  const percent = course.lessonCount ? Math.round((done.size / course.lessonCount) * 100) : 0;
  const firstOpen = course.lessons.find((l) => !done.has(l.id))?.id ?? course.lessons[0]?.id ?? null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <Link href="/courses" className="text-sm text-muted hover:text-fg">← All courses</Link>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-12">
          <header className="space-y-5">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">{course.track} · {course.level}</p>
            <h1 className="text-4xl font-bold sm:text-5xl">{course.title}</h1>
            <p className="text-lg text-muted">{course.summary}</p>
            <p className="flex flex-wrap items-center gap-4 font-mono text-sm text-muted">
              <span>{course.lessonCount} lessons</span>
              <span className="inline-flex items-center gap-1"><Clock className="size-4" aria-hidden />{course.totalMinutes} min</span>
              {course.rating !== null && (
                <span className="inline-flex items-center gap-1"><Star className="size-4 fill-accent text-accent" aria-hidden />{course.rating} · {course.reviewCount} reviews</span>
              )}
            </p>
          </header>

          <section aria-labelledby="curriculum" className="space-y-4">
            <h2 id="curriculum" className="text-2xl font-bold">Curriculum</h2>
            {course.lessons.length === 0 ? (
              <p className="text-muted">Lessons are being added.</p>
            ) : (
              <ol className="divide-y divide-line overflow-hidden rounded-3xl border border-line bg-surface">
                {course.lessons.map((l, i) => {
                  const isDone = done.has(l.id);
                  const Icon = isDone ? CheckCircle2 : enrolled ? PlayCircle : Lock;
                  const row = (
                    <>
                      <Icon className={`size-5 shrink-0 ${isDone ? "text-accent" : "text-muted"}`} aria-hidden />
                      <span className="flex-1">
                        <span className="font-mono text-xs text-muted">{String(i + 1).padStart(2, "0")}</span>{" "}
                        {l.title}
                      </span>
                      <span className="font-mono text-xs text-muted">{l.durationMin} min</span>
                      {isDone && <span className="sr-only">(completed)</span>}
                    </>
                  );
                  return (
                    <li key={l.id}>
                      {enrolled ? (
                        <Link href={`/courses/${course.slug}/lessons/${l.id}`} className="flex items-center gap-4 px-5 py-4 transition-colors hover:bg-surface-2">
                          {row}
                        </Link>
                      ) : (
                        <div className="flex items-center gap-4 px-5 py-4 text-muted">{row}</div>
                      )}
                    </li>
                  );
                })}
              </ol>
            )}
          </section>

          <section aria-labelledby="reviews" className="space-y-6">
            <h2 id="reviews" className="text-2xl font-bold">Learner reviews</h2>
            {enrolled && (
              <ReviewForm slug={course.slug} initialRating={progress?.myReview?.rating ?? null} initialBody={progress?.myReview?.body ?? null} />
            )}
            {reviews.length === 0 ? (
              <p className="text-muted">No reviews yet.</p>
            ) : (
              <ul className="grid gap-4">
                {reviews.map((r) => (
                  <li key={r.id} className="rounded-3xl border border-line bg-surface p-6">
                    <div className="flex items-center justify-between gap-4">
                      <p className="font-semibold">{r.authorName}</p>
                      <p className="flex gap-0.5" aria-label={`${r.rating} out of 5 stars`}>
                        {[1, 2, 3, 4, 5].map((n) => (
                          <Star key={n} aria-hidden className={`size-4 ${n <= r.rating ? "fill-accent text-accent" : "text-muted"}`} />
                        ))}
                      </p>
                    </div>
                    {r.body && <p className="mt-3 text-muted">{r.body}</p>}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="overflow-hidden rounded-3xl border border-line bg-surface">
            <CourseThumb src={course.thumbnailUrl} title={course.title} />
            <div className="space-y-5 p-6">
              <p className="font-display text-3xl font-bold text-accent">Free</p>
              <EnrollButton slug={course.slug} loggedIn={!!me} enrolled={enrolled} firstLessonId={firstOpen} />
              {enrolled && (
                <div className="space-y-2">
                  <div className="flex justify-between text-sm text-muted">
                    <span>Your progress</span>
                    <span>{percent}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-label="Your progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
                    <div className="h-full rounded-full bg-accent" style={{ width: `${percent}%` }} />
                  </div>
                  {progress?.completedAt && <p className="text-sm text-accent">Course complete. Your certificate is on your dashboard.</p>}
                </div>
              )}
              <p className="text-xs text-muted">Certificate on completion. Verifiable online.</p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
