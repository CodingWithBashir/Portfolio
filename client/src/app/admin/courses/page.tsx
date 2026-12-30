import type { Metadata } from "next";
import Link from "next/link";
import { apiGet } from "@/lib/server-api";
import { primaryBtn } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Manage courses", robots: { index: false } };

type AdminCourse = {
  id: string;
  slug: string;
  title: string;
  track: string;
  level: string;
  published: boolean;
  lessonCount: number;
  enrolled: number;
  completed: number;
};

export default async function AdminCoursesPage() {
  const { data } = await apiGet<{ courses: AdminCourse[] }>("/api/admin/courses");
  const courses = data?.courses ?? [];

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold sm:text-4xl">Courses</h1>
          <p className="text-muted">Create courses, upload lessons and PDFs, and publish when ready.</p>
        </div>
        <Link href="/admin/courses/new" className={primaryBtn}>New course</Link>
      </header>

      {courses.length === 0 ? (
        <p className="rounded-3xl border border-dashed border-line p-10 text-center text-muted">No courses yet.</p>
      ) : (
        <div className="overflow-x-auto rounded-3xl border border-line bg-surface">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <thead className="text-muted">
              <tr>
                <th scope="col" className="px-5 py-3 font-semibold">Course</th>
                <th scope="col" className="px-5 py-3 font-semibold">Status</th>
                <th scope="col" className="px-5 py-3 text-right font-semibold">Lessons</th>
                <th scope="col" className="px-5 py-3 text-right font-semibold">Enrolled</th>
                <th scope="col" className="px-5 py-3 text-right font-semibold">Completed</th>
                <th scope="col" className="px-5 py-3"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {courses.map((c) => (
                <tr key={c.id} className="border-t border-line">
                  <td className="px-5 py-4">
                    <p className="font-semibold">{c.title}</p>
                    <p className="font-mono text-xs text-muted">{c.track} · {c.level} · /{c.slug}</p>
                  </td>
                  <td className="px-5 py-4">
                    <span className={`rounded-full px-3 py-1 font-mono text-xs ${c.published ? "bg-accent/15 text-accent" : "bg-surface-2 text-muted"}`}>
                      {c.published ? "Published" : "Draft"}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right tabular-nums">{c.lessonCount}</td>
                  <td className="px-5 py-4 text-right tabular-nums">{c.enrolled}</td>
                  <td className="px-5 py-4 text-right tabular-nums">{c.completed}</td>
                  <td className="px-5 py-4 text-right">
                    <Link href={`/admin/courses/${c.id}`} className="font-semibold text-accent underline-offset-4 hover:underline">Edit</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
