import { Router } from "express";
import { z } from "zod";
import path from "node:path";
import { existsSync } from "node:fs";
import { requireUser } from "../middleware/auth.js";
import { UPLOAD_DIR } from "../middleware/upload.js";
import { db, type CourseRecord, type DbData, type Enrollment } from "../lib/db.js";
import { newCertificateCode, newId } from "../lib/security.js";

export const coursesRouter = Router();

const avg = (xs: number[]) => (xs.length ? Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) * 10) / 10 : null);

function courseCard(c: CourseRecord, d: DbData) {
  const reviews = d.reviews.filter((r) => r.courseId === c.id && !r.hidden);
  return {
    slug: c.slug,
    title: c.title,
    summary: c.summary,
    level: c.level,
    track: c.track,
    lessonCount: c.lessons.length,
    totalMinutes: c.lessons.reduce((sum, l) => sum + l.durationMin, 0),
    thumbnailUrl: c.thumbnailFileId ? `/api/files/${c.thumbnailFileId}` : null,
    rating: avg(reviews.map((r) => r.rating)),
    reviewCount: reviews.length,
  };
}

function findCourse(slug: string, includeDrafts: boolean) {
  return db.read((d) => {
    const c = d.courses.find((x) => x.slug === slug);
    if (!c || (!c.published && !includeDrafts)) return null;
    return c;
  });
}

coursesRouter.get("/", (_req, res) => {
  res.json({
    courses: db.read((d) => d.courses.filter((c) => c.published).map((c) => courseCard(c, d))),
  });
});

coursesRouter.get("/:slug", (req, res) => {
  const course = findCourse(String(req.params.slug), req.user?.role === "admin");
  if (!course) {
    res.status(404).json({ error: "Course not found" });
    return;
  }
  const result = db.read((d) => {
    const reviews = d.reviews
      .filter((r) => r.courseId === course.id && !r.hidden)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((r) => ({ id: r.id, authorName: r.authorName, rating: r.rating, body: r.body, createdAt: r.createdAt }));
    const enrollment = req.user
      ? d.enrollments.find((e) => e.courseId === course.id && e.userId === req.user!.id)
      : undefined;
    const myReview = req.user ? d.reviews.find((r) => r.courseId === course.id && r.userId === req.user!.id) : undefined;
    return {
      course: {
        ...courseCard(course, d),
        lessons: course.lessons.map((l) => ({ id: l.id, title: l.title, kind: l.kind, durationMin: l.durationMin })),
      },
      reviews,
      me: req.user
        ? {
            enrolled: !!enrollment,
            completedLessonIds: enrollment?.completedLessonIds ?? [],
            completedAt: enrollment?.completedAt ?? null,
            myReview: myReview ? { rating: myReview.rating, body: myReview.body } : null,
          }
        : null,
    };
  });
  res.json(result);
});

coursesRouter.post("/:slug/enroll", requireUser, (req, res) => {
  const course = findCourse(String(req.params.slug), false);
  if (!course) {
    res.status(404).json({ error: "Course not found" });
    return;
  }
  const userId = req.user!.id;
  db.write((d) => {
    if (!d.enrollments.some((e) => e.courseId === course.id && e.userId === userId)) {
      d.enrollments.push({
        id: newId(),
        userId,
        courseId: course.id,
        completedLessonIds: [],
        createdAt: new Date().toISOString(),
      });
    }
  });
  res.status(201).json({ ok: true });
});

/** Full lesson content. Only for enrolled learners and admins. */
coursesRouter.get("/:slug/learn", requireUser, (req, res) => {
  const course = findCourse(String(req.params.slug), req.user!.role === "admin");
  if (!course) {
    res.status(404).json({ error: "Course not found" });
    return;
  }
  const enrollment = db.read((d) => d.enrollments.find((e) => e.courseId === course.id && e.userId === req.user!.id));
  if (!enrollment && req.user!.role !== "admin") {
    res.status(403).json({ error: "Enroll in this course to start learning." });
    return;
  }
  res.json({
    course: {
      slug: course.slug,
      title: course.title,
      lessons: course.lessons.map((l) => ({
        id: l.id,
        title: l.title,
        kind: l.kind,
        durationMin: l.durationMin,
        body: l.kind === "text" ? (l.body ?? "") : null,
        fileUrl: l.fileId ? `/api/files/${l.fileId}` : null,
      })),
    },
    completedLessonIds: enrollment?.completedLessonIds ?? [],
  });
});

const progressSchema = z.object({ done: z.boolean() });

/** Marks a lesson done or not done. Issues a certificate when every lesson is complete. */
coursesRouter.post("/:slug/lessons/:lessonId/progress", requireUser, (req, res) => {
  const parsed = progressSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Send { done: true | false }" });
    return;
  }
  const course = findCourse(String(req.params.slug), false);
  if (!course || !course.lessons.some((l) => l.id === String(req.params.lessonId))) {
    res.status(404).json({ error: "Lesson not found" });
    return;
  }
  const userId = req.user!.id;

  const outcome = db.write((d) => {
    const enrollment: Enrollment | undefined = d.enrollments.find((e) => e.courseId === course.id && e.userId === userId);
    if (!enrollment) return { error: "Enroll first." as const };

    const lessonId = String(req.params.lessonId);
    const set = new Set(enrollment.completedLessonIds);
    if (parsed.data.done) set.add(lessonId);
    else set.delete(lessonId);
    enrollment.completedLessonIds = [...set];

    const allDone = course.lessons.every((l) => set.has(l.id));
    let certificate: { code: string } | null = null;
    if (allDone && !enrollment.completedAt) {
      enrollment.completedAt = new Date().toISOString();
      const code = newCertificateCode();
      d.certificates.push({
        id: newId(),
        code,
        userId,
        courseId: course.id,
        recipientName: req.user!.name,
        courseTitle: course.title,
        issuedAt: enrollment.completedAt,
      });
      certificate = { code };
    } else if (!allDone) {
      enrollment.completedAt = undefined;
    }
    return { completedLessonIds: enrollment.completedLessonIds, certificate };
  });

  if ("error" in outcome) {
    res.status(403).json(outcome);
    return;
  }
  res.json(outcome);
});

const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  body: z.string().trim().max(1000).default(""),
});

coursesRouter.post("/:slug/reviews", requireUser, (req, res) => {
  const parsed = reviewSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Rating must be a whole number from 1 to 5." });
    return;
  }
  const course = findCourse(String(req.params.slug), false);
  if (!course) {
    res.status(404).json({ error: "Course not found" });
    return;
  }
  const user = req.user!;
  const enrolled = db.read((d) => d.enrollments.some((e) => e.courseId === course.id && e.userId === user.id));
  if (!enrolled) {
    res.status(403).json({ error: "Enroll in this course before reviewing it." });
    return;
  }
  db.write((d) => {
    const existing = d.reviews.find((r) => r.courseId === course.id && r.userId === user.id);
    if (existing) {
      Object.assign(existing, { rating: parsed.data.rating, body: parsed.data.body, createdAt: new Date().toISOString() });
    } else {
      d.reviews.push({
        id: newId(),
        userId: user.id,
        courseId: course.id,
        authorName: user.name,
        rating: parsed.data.rating,
        body: parsed.data.body,
        hidden: false,
        createdAt: new Date().toISOString(),
      });
    }
  });
  res.status(201).json({ ok: true });
});

/** Learner dashboard: enrolments with progress, plus earned certificates. */
export const dashboardRouter = Router();

dashboardRouter.get("/", requireUser, (req, res) => {
  const userId = req.user!.id;
  const data = db.read((d) => {
    const enrollments = d.enrollments
      .filter((e) => e.userId === userId)
      .map((e) => {
        const course = d.courses.find((c) => c.id === e.courseId);
        if (!course) return null;
        const total = course.lessons.length;
        const done = e.completedLessonIds.length;
        return {
          courseSlug: course.slug,
          courseTitle: course.title,
          total,
          done,
          percent: total ? Math.round((done / total) * 100) : 0,
          completedAt: e.completedAt ?? null,
          nextLessonId: course.lessons.find((l) => !e.completedLessonIds.includes(l.id))?.id ?? null,
        };
      })
      .filter(Boolean);
    const certificates = d.certificates
      .filter((c) => c.userId === userId)
      .map((c) => ({ code: c.code, courseTitle: c.courseTitle, issuedAt: c.issuedAt }));
    return { enrollments, certificates };
  });
  res.json(data);
});

/** Public verification of a certificate code. */
export const verifyRouter = Router();

verifyRouter.get("/:code", (req, res) => {
  const code = String(req.params.code).toUpperCase();
  const cert = db.read((d) => d.certificates.find((c) => c.code === code));
  if (!cert) {
    res.status(404).json({ error: "No certificate matches this code." });
    return;
  }
  res.json({
    code: cert.code,
    recipientName: cert.recipientName,
    courseTitle: cert.courseTitle,
    issuedAt: cert.issuedAt,
  });
});

/** Files. Thumbnails are public. Lesson files need enrolment, or admin role. */
export const filesRouter = Router();

filesRouter.get("/:id", (req, res) => {
  const file = db.read((d) => d.files.find((f) => f.id === String(req.params.id)));
  if (!file || !existsSync(path.join(UPLOAD_DIR, file.storedName))) {
    res.status(404).json({ error: "File not found" });
    return;
  }

  if (!file.public) {
    if (!req.user) {
      res.status(401).json({ error: "Please log in to view this file." });
      return;
    }
    const allowed =
      req.user.role === "admin" ||
      db.read((d) => {
        const course = d.courses.find((c) => c.lessons.some((l) => l.fileId === file.id));
        return !!course && d.enrollments.some((e) => e.courseId === course.id && e.userId === req.user!.id);
      });
    if (!allowed) {
      res.status(403).json({ error: "Enroll in this course to open this file." });
      return;
    }
  }

  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Content-Disposition", `inline; filename="${encodeURIComponent(file.originalName)}"`);
  res.setHeader("Cache-Control", file.public ? "public, max-age=86400" : "private, no-store");
  res.sendFile(path.join(UPLOAD_DIR, file.storedName), { headers: { "Content-Type": file.mime } });
});
