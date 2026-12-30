import type { Metadata } from "next";
import Link from "next/link";
import { CourseForm } from "@/components/admin/course-form";

export const metadata: Metadata = { title: "New course", robots: { index: false } };

export default function NewCoursePage() {
  return (
    <div className="space-y-6">
      <Link href="/admin/courses" className="text-sm text-muted hover:text-fg">← Courses</Link>
      <h1 className="text-3xl font-bold sm:text-4xl">New course</h1>
      <p className="text-muted">Save the basics first. You can add lessons and PDFs on the next screen.</p>
      <CourseForm />
    </div>
  );
}
