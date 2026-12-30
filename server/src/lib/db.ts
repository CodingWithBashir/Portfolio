import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { Lesson, Project, ProjectCategory } from "../data/content.js";

export type Role = "user" | "admin";

export type User = {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
  createdAt: string;
};

export type Session = { tokenHash: string; userId: string; expiresAt: number };

export type CourseRecord = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  track: string;
  published: boolean;
  thumbnailFileId?: string;
  lessons: Lesson[];
  createdAt: string;
};

export type Enrollment = {
  id: string;
  userId: string;
  courseId: string;
  completedLessonIds: string[];
  createdAt: string;
  completedAt?: string;
};

export type Certificate = {
  id: string;
  code: string;
  userId: string;
  courseId: string;
  recipientName: string;
  courseTitle: string;
  issuedAt: string;
};

export type Review = {
  id: string;
  userId: string;
  courseId: string;
  authorName: string;
  rating: number;
  body: string;
  hidden: boolean;
  createdAt: string;
};

export type Message = {
  id: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  receivedAt: string;
  read: boolean;
};

export type Subscriber = {
  id: string;
  email: string;
  token: string;
  active: boolean;
  createdAt: string;
};

export type StoredFile = {
  id: string;
  originalName: string;
  storedName: string;
  mime: string;
  size: number;
  public: boolean;
  uploadedBy: string;
  createdAt: string;
};

export type DbData = {
  users: User[];
  sessions: Session[];
  projects: Project[];
  courses: CourseRecord[];
  enrollments: Enrollment[];
  certificates: Certificate[];
  reviews: Review[];
  messages: Message[];
  subscribers: Subscriber[];
  files: StoredFile[];
  pageViews: Record<string, number>;
  seeded: boolean;
};

const EMPTY: DbData = {
  users: [],
  sessions: [],
  projects: [],
  courses: [],
  enrollments: [],
  certificates: [],
  reviews: [],
  messages: [],
  subscribers: [],
  files: [],
  pageViews: {},
  seeded: false,
};

/**
 * Small JSON-file database, suited to a personal site.
 * Writes are atomic (temp file + rename) and saved on every mutation.
 * Keep the access functions stable so it can later move to Postgres.
 */
class Store {
  private data: DbData;
  private readonly file: string;

  constructor(file: string) {
    this.file = file;
    mkdirSync(path.dirname(file), { recursive: true });
    const loaded = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
    this.data = { ...structuredClone(EMPTY), ...loaded };
  }

  /** Read-only access. Do not mutate what the callback receives. */
  read<T>(fn: (db: DbData) => T): T {
    return fn(this.data);
  }

  /** Mutating access. Saved to disk after the callback returns. */
  write<T>(fn: (db: DbData) => T): T {
    const result = fn(this.data);
    this.save();
    return result;
  }

  private save() {
    const tmp = `${this.file}.tmp`;
    writeFileSync(tmp, JSON.stringify(this.data));
    renameSync(tmp, this.file);
  }
}

const dbFile = process.env.DB_FILE ?? path.resolve(process.cwd(), "data", "db.json");
export const db = new Store(dbFile);

export function isCategory(v: string): v is ProjectCategory {
  return ["web", "mobile", "ai", "saas", "desktop", "school"].includes(v);
}
