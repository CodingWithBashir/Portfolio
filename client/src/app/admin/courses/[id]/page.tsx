import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { apiGet } from "@/lib/server-api";
import { CourseForm, type CourseFormValues } from "@/components/admin/course-form";
import { CourseManager, type AdminLesson } from "@/components/admin/course-manager";
import { DeleteCourseButton } from "@/components/admin/delete-course-button";

export const metadata: Metadata = { title: "Edit course", robots: { index: false } };

type Props = { params: Promise<{ id: string }> };

type Detail = {
  course: CourseFormValues & { id: string; slug: string; lessons: AdminLesson[] };
  fileNames: Record<string, string>;
};

export default async function EditCoursePage({ params }: Props) {
  const { id } = await params;
  const r = await apiGet<Detail>(`/api/admin/courses/${encodeURIComponent(id)}`);
  if (!r.data) notFound();
  const { course, fileNames } = r.data;

  const initial: CourseFormValues = {
    id: course.id,
    title: course.title,
    slug: course.slug,
    summary: course.summary,
    level: course.level,
    track: course.track,
    published: course.published,
    thumbnailFileId: course.thumbnailFileId ?? null,
    thumbnailName: course.thumbnailFileId ? fileNames[course.thumbnailFileId] ?? "Cover image" : null,
  };

  return (
    <div className="space-y-10">
      <div className="space-y-4">
        <Link href="/admin/courses" className="text-sm text-muted hover:text-fg">← Courses</Link>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <h1 className="text-3xl font-bold sm:text-4xl">{course.title}</h1>
          <DeleteCourseButton id={course.id} title={course.title} />
        </div>
      </div>

      <section aria-labelledby="details-title" className="space-y-4">
        <h2 id="details-title" className="text-2xl font-bold">Details</h2>
        <CourseForm initial={initial} />
      </section>

      <CourseManager
        courseId={course.id}
        lessons={course.lessons}
        fileNames={fileNames}
        published={course.published}
        slug={course.slug}
      />
    </div>
  );
}
