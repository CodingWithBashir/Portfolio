import { Router, type Request, type Response } from "express";
import { randomUUID } from "node:crypto";
import { unlink } from "node:fs/promises";
import path from "node:path";
import { z } from "zod";
import { requireAdmin } from "../middleware/auth.js";
import { ALLOWED, MAX_UPLOAD_MB, UPLOAD_DIR, upload } from "../middleware/upload.js";
import { db, isCategory, type CourseRecord, type DbData } from "../lib/db.js";
import { newId } from "../lib/security.js";

export const adminRouter = Router();
adminRouter.use(requireAdmin);

const now = () => new Date().toISOString();

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80) || `item-${randomUUID().slice(0, 8)}`;

function uniqueSlug(base: string, taken: (slug: string) => boolean) {
  let slug = base;
  let n = 2;
  while (taken(slug)) slug = `${base}-${n++}`;
  return slug;
}

/** Delete a stored file from disk and the database, unless something still uses it. */
async function removeFileIfUnused(fileId: string) {
  const stillUsed = db.read((d) =>
    d.courses.some((c) => c.thumbnailFileId === fileId || c.lessons.some((l) => l.fileId === fileId)),
  );
  if (stillUsed) return;
  const file = db.write((d) => {
    const f = d.files.find((x) => x.id === fileId);
    d.files = d.files.filter((x) => x.id !== fileId);
    return f;
  });
  if (file) await unlink(path.join(UPLOAD_DIR, file.storedName)).catch(() => undefined);
}

// ----- Stats -----------------------------------------------------------------

adminRouter.get("/stats", (_req, res) => {
  const stats = db.read((d) => {
    const views = Object.entries(d.pageViews)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([path, count]) => ({ path, count }));
    return {
      users: d.users.filter((u) => u.role === "user").length,
      enrollments: d.enrollments.length,
      completions: d.enrollments.filter((e) => e.completedAt).length,
      certificates: d.certificates.length,
      messages: d.messages.length,
      unreadMessages: d.messages.filter((m) => !m.read).length,
      subscribers: d.subscribers.filter((s) => s.active).length,
      reviews: d.reviews.length,
      projects: d.projects.length,
      courses: d.courses.length,
      totalViews: Object.values(d.pageViews).reduce((a, b) => a + b, 0),
      topPages: views,
    };
  });
  res.json({ stats });
});

// ----- Uploads ---------------------------------------------------------------

adminRouter.post("/upload", (req: Request, res: Response) => {
  upload.single("file")(req, res, (err: unknown) => {
    if (err) {
      const message =
        typeof err === "object" && err && "code" in err && err.code === "LIMIT_FILE_SIZE"
          ? `File is larger than ${MAX_UPLOAD_MB} MB.`
          : err instanceof Error
            ? err.message
            : "Upload failed.";
      res.status(400).json({ error: message });
      return;
    }
    if (!req.file) {
      res.status(400).json({ error: "Choose a file to upload." });
      return;
    }
    const purpose = req.body?.purpose === "thumbnail" ? "thumbnail" : "lesson";
    const mime = req.file.mimetype;
    if (purpose === "thumbnail" && ALLOWED[mime]?.kind !== "image") {
      res.status(400).json({ error: "Thumbnails must be PNG, JPG or WebP." });
      return;
    }
    const record = db.write((d) => {
      const f = {
        id: newId(),
        originalName: req.file!.originalname.slice(0, 200),
        storedName: req.file!.filename,
        mime,
        size: req.file!.size,
        public: purpose === "thumbnail",
        uploadedBy: req.user!.id,
        createdAt: now(),
      };
      d.files.push(f);
      return f;
    });
    res.status(201).json({ file: { id: record.id, name: record.originalName, mime, size: record.size, url: `/api/files/${record.id}` } });
  });
});

// ----- Projects --------------------------------------------------------------

const projectSchema = z.object({
  title: z.string().trim().min(2).max(120),
  summary: z.string().trim().min(10).max(300),
  category: z.string().refine(isCategory, "Pick a valid category"),
  year: z.number().int().min(2000).max(2100),
  role: z.string().trim().min(2).max(80),
  stack: z.array(z.string().trim().min(1).max(40)).max(20),
  featured: z.boolean(),
  published: z.boolean(),
  liveUrl: z.url().or(z.literal("")).optional(),
  repoUrl: z.url().or(z.literal("")).optional(),
  caseStudy: z.object({
    problem: z.string().trim().max(2000),
    approach: z.array(z.string().trim().min(1).max(500)).max(12),
    outcome: z.array(z.string().trim().min(1).max(500)).max(12),
  }),
  accent: z.enum(["lime", "sky", "amber", "rose"]),
});

function cleanProject<T extends z.infer<typeof projectSchema>>(p: T) {
  return {
    ...p,
    category: p.category as "web" | "mobile" | "ai" | "saas" | "desktop" | "school",
    liveUrl: p.liveUrl || undefined,
    repoUrl: p.repoUrl || undefined,
  };
}

adminRouter.get("/projects", (_req, res) => {
  res.json({ projects: db.read((d) => d.projects) });
});

adminRouter.post("/projects", (req, res) => {
  const parsed = projectSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid project" });
    return;
  }
  const project = db.write((d) => {
    const slug = uniqueSlug(slugify(parsed.data.title), (s) => d.projects.some((p) => p.slug === s));
    const p = { slug, ...cleanProject(parsed.data) };
    d.projects.push(p);
    return p;
  });
  res.status(201).json({ project });
});

adminRouter.put("/projects/:slug", (req, res) => {
  const parsed = projectSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid project" });
    return;
  }
  const project = db.write((d) => {
    const idx = d.projects.findIndex((p) => p.slug === String(req.params.slug));
    if (idx === -1) return null;
    d.projects[idx] = { slug: String(req.params.slug), ...cleanProject(parsed.data) };
    return d.projects[idx];
  });
  if (!project) {
    res.status(404).json({ error: "Project not found" });
    return;
  }
  res.json({ project });
});

adminRouter.delete("/projects/:slug", (req, res) => {
  const removed = db.write((d) => {
    const before = d.projects.length;
    d.projects = d.projects.filter((p) => p.slug !== String(req.params.slug));
    return before !== d.projects.length;
  });
  res.status(removed ? 204 : 404).end();
});

// ----- Courses ---------------------------------------------------------------

const courseSchema = z.object({
  title: z.string().trim().min(3).max(120),
  slug: z.string().trim().max(80).optional(),
  summary: z.string().trim().min(10).max(300),
  level: z.enum(["Beginner", "Intermediate", "Advanced"]),
  track: z.string().trim().min(2).max(40),
  published: z.boolean(),
  thumbnailFileId: z.string().max(40).nullable().optional(),
});

adminRouter.get("/courses", (_req, res) => {
  res.json({
    courses: db.read((d) =>
      d.courses.map((c) => ({
        id: c.id,
        slug: c.slug,
        title: c.title,
        summary: c.summary,
        level: c.level,
        track: c.track,
        published: c.published,
        thumbnailFileId: c.thumbnailFileId ?? null,
        lessonCount: c.lessons.length,
        enrolled: d.enrollments.filter((e) => e.courseId === c.id).length,
        completed: d.enrollments.filter((e) => e.courseId === c.id && e.completedAt).length,
      })),
    ),
  });
});

adminRouter.get("/courses/:id", (req, res) => {
  const course = db.read((d) => d.courses.find((c) => c.id === String(req.params.id)));
  if (!course) {
    res.status(404).json({ error: "Course not found" });
    return;
  }
  const fileNames = db.read((d) => {
    const ids = new Set([course.thumbnailFileId, ...course.lessons.map((l) => l.fileId)].filter(Boolean));
    return Object.fromEntries(d.files.filter((f) => ids.has(f.id)).map((f) => [f.id, f.originalName]));
  });
  res.json({ course, fileNames });
});

adminRouter.post("/courses", (req, res) => {
  const parsed = courseSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid course" });
    return;
  }
  const course = db.write((d) => {
    const slug = uniqueSlug(slugify(parsed.data.slug || parsed.data.title), (s) => d.courses.some((c) => c.slug === s));
    const c: CourseRecord = {
      id: newId(),
      slug,
      title: parsed.data.title,
      summary: parsed.data.summary,
      level: parsed.data.level,
      track: parsed.data.track,
      published: parsed.data.published,
      thumbnailFileId: parsed.data.thumbnailFileId || undefined,
      lessons: [],
      createdAt: now(),
    };
    d.courses.push(c);
    return c;
  });
  res.status(201).json({ course });
});

adminRouter.put("/courses/:id", (req, res) => {
  const parsed = courseSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid course" });
    return;
  }
  const result = db.write((d) => {
    const c = d.courses.find((x) => x.id === String(req.params.id));
    if (!c) return { missing: true as const };
    const { slug, thumbnailFileId, ...rest } = parsed.data;
    Object.assign(c, rest);
    if (slug && slug !== c.slug) {
      c.slug = uniqueSlug(slugify(slug), (s) => d.courses.some((x) => x.slug === s && x.id !== c.id));
    }
    if (thumbnailFileId !== undefined) c.thumbnailFileId = thumbnailFileId || undefined;
    return { course: c };
  });
  if ("missing" in result) {
    res.status(404).json({ error: "Course not found" });
    return;
  }
  res.json(result);
});

adminRouter.delete("/courses/:id", async (req, res) => {
  const removedFiles = db.write((d) => {
    const c = d.courses.find((x) => x.id === String(req.params.id));
    if (!c) return null;
    const fileIds = [c.thumbnailFileId, ...c.lessons.map((l) => l.fileId)].filter(Boolean) as string[];
    d.courses = d.courses.filter((x) => x.id !== c.id);
    d.enrollments = d.enrollments.filter((e) => e.courseId !== c.id);
    d.reviews = d.reviews.filter((r) => r.courseId !== c.id);
    // Certificates stay so earned credentials still verify. Their course title is stored on the record.
    return fileIds;
  });
  if (!removedFiles) {
    res.status(404).json({ error: "Course not found" });
    return;
  }
  for (const id of removedFiles) await removeFileIfUnused(id);
  res.status(204).end();
});

// ----- Lessons ---------------------------------------------------------------

const lessonSchema = z
  .object({
    title: z.string().trim().min(2).max(160),
    kind: z.enum(["text", "file", "video"]),
    body: z.string().max(50_000).optional(),
    fileId: z.string().max(40).nullable().optional(),
    durationMin: z.number().int().min(1).max(600),
  })
  .superRefine((v, ctx) => {
    if (v.kind === "text" && !v.body?.trim()) ctx.addIssue({ code: "custom", message: "Text lessons need content.", path: ["body"] });
    if (v.kind !== "text" && !v.fileId) ctx.addIssue({ code: "custom", message: "Upload a file for this lesson.", path: ["fileId"] });
  });

function checkFileKind(fileId: string | null | undefined, kind: "text" | "file" | "video") {
  if (!fileId) return null;
  const f = db.read((d) => d.files.find((x) => x.id === fileId));
  if (!f) return "That file no longer exists. Upload it again.";
  const k = ALLOWED[f.mime]?.kind;
  if (kind === "video" && k !== "video") return "Video lessons need an MP4 or WebM file.";
  if (kind === "file" && k !== "pdf") return "File lessons need a PDF.";
  return null;
}

adminRouter.post("/courses/:id/lessons", (req, res) => {
  const parsed = lessonSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid lesson" });
    return;
  }
  const fileProblem = checkFileKind(parsed.data.fileId, parsed.data.kind);
  if (fileProblem) {
    res.status(400).json({ error: fileProblem });
    return;
  }
  const lesson = db.write((d) => {
    const c = d.courses.find((x) => x.id === String(req.params.id));
    if (!c) return null;
    const l = {
      id: newId().slice(0, 10),
      title: parsed.data.title,
      kind: parsed.data.kind,
      body: parsed.data.kind === "text" ? parsed.data.body : undefined,
      fileId: parsed.data.kind === "text" ? undefined : parsed.data.fileId || undefined,
      durationMin: parsed.data.durationMin,
    };
    c.lessons.push(l);
    return l;
  });
  if (!lesson) {
    res.status(404).json({ error: "Course not found" });
    return;
  }
  res.status(201).json({ lesson });
});

adminRouter.put("/courses/:id/lessons/:lessonId", async (req, res) => {
  const parsed = lessonSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid lesson" });
    return;
  }
  const fileProblem = checkFileKind(parsed.data.fileId, parsed.data.kind);
  if (fileProblem) {
    res.status(400).json({ error: fileProblem });
    return;
  }
  const result = db.write((d) => {
    const c = d.courses.find((x) => x.id === String(req.params.id));
    const idx = c?.lessons.findIndex((l) => l.id === String(req.params.lessonId)) ?? -1;
    if (!c || idx === -1) return null;
    const previousFile = c.lessons[idx].fileId;
    c.lessons[idx] = {
      id: String(req.params.lessonId),
      title: parsed.data.title,
      kind: parsed.data.kind,
      body: parsed.data.kind === "text" ? parsed.data.body : undefined,
      fileId: parsed.data.kind === "text" ? undefined : parsed.data.fileId || undefined,
      durationMin: parsed.data.durationMin,
    };
    return { lesson: c.lessons[idx], previousFile };
  });
  if (!result) {
    res.status(404).json({ error: "Lesson not found" });
    return;
  }
  if (result.previousFile && result.previousFile !== result.lesson.fileId) {
    await removeFileIfUnused(result.previousFile);
  }
  res.json({ lesson: result.lesson });
});

adminRouter.delete("/courses/:id/lessons/:lessonId", async (req, res) => {
  const fileId = db.write((d) => {
    const c = d.courses.find((x) => x.id === String(req.params.id));
    const lesson = c?.lessons.find((l) => l.id === String(req.params.lessonId));
    if (!c || !lesson) return undefined as string | null | undefined;
    c.lessons = c.lessons.filter((l) => l.id !== lesson.id);
    // Lesson completion no longer counts for anyone, so drop it from enrolments.
    for (const e of d.enrollments.filter((x) => x.courseId === c.id)) {
      e.completedLessonIds = e.completedLessonIds.filter((id) => id !== lesson.id);
    }
    return lesson.fileId ?? null;
  });
  if (fileId === undefined) {
    res.status(404).json({ error: "Lesson not found" });
    return;
  }
  if (fileId) await removeFileIfUnused(fileId);
  res.status(204).end();
});

adminRouter.put("/courses/:id/lessons-order", (req, res) => {
  const ids = z.array(z.string()).safeParse(req.body?.order);
  if (!ids.success) {
    res.status(400).json({ error: "Send { order: [lessonId, ...] }" });
    return;
  }
  const ok = db.write((d) => {
    const c = d.courses.find((x) => x.id === String(req.params.id));
    if (!c) return false;
    const byId = new Map(c.lessons.map((l) => [l.id, l]));
    const reordered = ids.data.map((id) => byId.get(id)).filter(Boolean) as typeof c.lessons;
    const rest = c.lessons.filter((l) => !ids.data.includes(l.id));
    c.lessons = [...reordered, ...rest];
    return true;
  });
  res.status(ok ? 204 : 404).end();
});

// ----- Inbox -----------------------------------------------------------------

adminRouter.get("/messages", (_req, res) => {
  res.json({ messages: db.read((d) => [...d.messages].sort((a, b) => b.receivedAt.localeCompare(a.receivedAt))) });
});

adminRouter.patch("/messages/:id", (req, res) => {
  const read = z.object({ read: z.boolean() }).safeParse(req.body);
  if (!read.success) {
    res.status(400).json({ error: "Send { read: true | false }" });
    return;
  }
  const ok = db.write((d) => {
    const m = d.messages.find((x) => x.id === String(req.params.id));
    if (m) m.read = read.data.read;
    return !!m;
  });
  res.status(ok ? 204 : 404).end();
});

adminRouter.delete("/messages/:id", (req, res) => {
  const ok = db.write((d) => {
    const before = d.messages.length;
    d.messages = d.messages.filter((m) => m.id !== String(req.params.id));
    return before !== d.messages.length;
  });
  res.status(ok ? 204 : 404).end();
});

// ----- Review moderation -----------------------------------------------------

adminRouter.get("/reviews", (_req, res) => {
  res.json({
    reviews: db.read((d: DbData) =>
      d.reviews
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .map((r) => ({
          id: r.id,
          courseTitle: d.courses.find((c) => c.id === r.courseId)?.title ?? "Deleted course",
          authorName: r.authorName,
          rating: r.rating,
          body: r.body,
          hidden: r.hidden,
          createdAt: r.createdAt,
        })),
    ),
  });
});

adminRouter.patch("/reviews/:id", (req, res) => {
  const body = z.object({ hidden: z.boolean() }).safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: "Send { hidden: true | false }" });
    return;
  }
  const ok = db.write((d) => {
    const r = d.reviews.find((x) => x.id === String(req.params.id));
    if (r) r.hidden = body.data.hidden;
    return !!r;
  });
  res.status(ok ? 204 : 404).end();
});

// ----- Subscribers -----------------------------------------------------------

adminRouter.get("/subscribers", (_req, res) => {
  res.json({
    subscribers: db.read((d) =>
      d.subscribers.map((s) => ({ id: s.id, email: s.email, active: s.active, createdAt: s.createdAt })),
    ),
  });
});

adminRouter.get("/subscribers.csv", (_req, res) => {
  const rows = db.read((d) => d.subscribers.filter((s) => s.active));
  const csv = ["email,subscribed_at", ...rows.map((s) => `${csvCell(s.email)},${csvCell(s.createdAt)}`)].join("\n");
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", 'attachment; filename="subscribers.csv"');
  res.send(csv + "\n");
});

/** Prevent CSV formula injection and quote values that contain commas or quotes. */
function csvCell(value: string) {
  const safe = /^[=+\-@]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}
