import { courseSeeds, projectSeeds } from "../data/content.js";
import { db, type User } from "./db.js";
import { hashPassword, newId } from "./security.js";

/** Runs at startup. First run fills projects and courses. Admin is created from env vars. */
export async function seed() {
  if (!db.read((d) => d.seeded)) {
    db.write((d) => {
      d.projects = structuredClone(projectSeeds);
      d.courses = courseSeeds.map((c) => ({
        id: newId(),
        slug: c.slug,
        title: c.title,
        summary: c.summary,
        level: c.level,
        track: c.track,
        published: c.published,
        lessons: structuredClone(c.lessons),
        createdAt: new Date().toISOString(),
      }));
      d.seeded = true;
    });
  }

  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) {
    console.warn("ADMIN_EMAIL or ADMIN_PASSWORD is not set. No admin account exists. See server/.env.example.");
    return;
  }

  const existing = db.read((d) => d.users.find((u) => u.email === email));
  if (existing) {
    if (existing.role !== "admin") db.write(() => (existing.role = "admin"));
    return;
  }

  const admin: User = {
    id: newId(),
    name: "Bashir",
    email,
    passwordHash: await hashPassword(password),
    role: "admin",
    createdAt: new Date().toISOString(),
  };
  db.write((d) => d.users.push(admin));
  console.log(`Admin account created for ${email}`);
}
