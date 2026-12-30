import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Award } from "lucide-react";
import { apiGet, getMe } from "@/lib/server-api";

export const metadata: Metadata = { title: "Dashboard", robots: { index: false } };

type Dashboard = {
  enrollments: {
    courseSlug: string;
    courseTitle: string;
    total: number;
    done: number;
    percent: number;
    completedAt: string | null;
    nextLessonId: string | null;
  }[];
  certificates: { code: string; courseTitle: string; issuedAt: string }[];
};

export default async function DashboardPage() {
  const me = await getMe();
  if (!me) redirect("/login?next=/dashboard");

  const { data } = await apiGet<Dashboard>("/api/dashboard");
  const enrollments = data?.enrollments ?? [];
  const certificates = data?.certificates ?? [];
  const inProgress = enrollments.filter((e) => !e.completedAt).length;

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-16 sm:px-6 lg:px-8">
      <header className="space-y-3">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">Dashboard</p>
        <h1 className="text-4xl font-bold sm:text-5xl">Hi, {me.name.split(" ")[0]}</h1>
        <p className="text-muted">Pick up where you left off, or start a new course.</p>
      </header>

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="In progress" value={inProgress} />
        <Stat label="Completed" value={enrollments.length - inProgress} />
        <Stat label="Certificates" value={certificates.length} />
      </div>

      <section aria-labelledby="my-courses" className="space-y-4">
        <div className="flex items-end justify-between">
          <h2 id="my-courses" className="text-2xl font-bold">My courses</h2>
          <Link href="/courses" className="text-sm font-semibold text-accent underline-offset-4 hover:underline">Browse courses</Link>
        </div>
        {enrollments.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-line p-10 text-center">
            <p className="text-muted">You have not enrolled in any course yet.</p>
            <Link href="/courses" className="mt-4 inline-flex rounded-full bg-accent px-5 py-2.5 font-semibold text-accent-ink">Explore free courses</Link>
          </div>
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">
            {enrollments.map((e) => (
              <li key={e.courseSlug} className="flex flex-col gap-4 rounded-3xl border border-line bg-surface p-6">
                <div className="flex items-start justify-between gap-4">
                  <h3 className="text-lg font-semibold">{e.courseTitle}</h3>
                  {e.completedAt && <span className="rounded-full border border-accent/50 px-3 py-1 font-mono text-xs text-accent">Done</span>}
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm text-muted">
                    <span>{e.done} of {e.total} lessons</span>
                    <span>{e.percent}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-label={`${e.courseTitle} progress`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={e.percent}>
                    <div className="h-full rounded-full bg-accent transition-[width]" style={{ width: `${e.percent}%` }} />
                  </div>
                </div>
                <Link
                  href={e.nextLessonId ? `/courses/${e.courseSlug}/lessons/${e.nextLessonId}` : `/courses/${e.courseSlug}`}
                  className="mt-auto inline-flex items-center gap-1 text-sm font-semibold text-accent underline-offset-4 hover:underline"
                >
                  {e.completedAt ? "Review course" : "Continue"} <ArrowRight className="size-4" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="my-certs" className="space-y-4">
        <h2 id="my-certs" className="text-2xl font-bold">My certificates</h2>
        {certificates.length === 0 ? (
          <p className="text-muted">Finish every lesson in a course to earn a certificate.</p>
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">
            {certificates.map((c) => (
              <li key={c.code} className="flex items-center justify-between gap-4 rounded-3xl border border-line bg-surface p-6">
                <div className="flex items-center gap-4">
                  <Award className="size-8 shrink-0 text-accent" aria-hidden />
                  <div>
                    <p className="font-semibold">{c.courseTitle}</p>
                    <p className="font-mono text-xs text-muted">{c.code}</p>
                  </div>
                </div>
                <Link href={`/verify/${c.code}`} className="text-sm font-semibold text-accent underline-offset-4 hover:underline">View</Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-3xl border border-line bg-surface p-6">
      <p className="font-display text-4xl font-bold tabular-nums">{value}</p>
      <p className="mt-1 text-sm text-muted">{label}</p>
    </div>
  );
}
