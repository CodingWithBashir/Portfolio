import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { z } from "zod";
import { SESSION_COOKIE, SESSION_DAYS } from "../middleware/auth.js";
import { db, type User } from "../lib/db.js";
import { hashPassword, newId, newSessionToken, sha256, verifyPassword } from "../lib/security.js";

export const authRouter = Router();

const credentialsLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many attempts. Try again in 15 minutes." },
});

const registerSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(60),
  email: z.email("Please enter a valid email").max(120).transform((e) => e.toLowerCase()),
  password: z.string().min(8, "Use at least 8 characters").max(200),
});

const loginSchema = z.object({
  email: z.email("Please enter a valid email").transform((e) => e.toLowerCase()),
  password: z.string().min(1, "Please enter your password").max(200),
});

const publicUser = (u: User) => ({ id: u.id, name: u.name, email: u.email, role: u.role });

function startSession(res: import("express").Response, userId: string) {
  const token = newSessionToken();
  const expiresAt = Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000;
  db.write((d) => {
    // Drop expired sessions while we are here.
    d.sessions = d.sessions.filter((s) => s.expiresAt > Date.now());
    d.sessions.push({ tokenHash: sha256(token), userId, expiresAt });
  });
  res.cookie(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: SESSION_DAYS * 24 * 60 * 60 * 1000,
    path: "/",
  });
}

authRouter.post("/register", async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid input" });
    return;
  }
  const { name, email, password } = parsed.data;

  if (db.read((d) => d.users.some((u) => u.email === email))) {
    // Same message as a generic failure would be ideal, but registration needs clarity to be usable.
    res.status(409).json({ error: "An account with this email already exists. Try logging in." });
    return;
  }

  const user: User = {
    id: newId(),
    name,
    email,
    passwordHash: await hashPassword(password),
    role: "user",
    createdAt: new Date().toISOString(),
  };
  db.write((d) => d.users.push(user));
  startSession(res, user.id);
  res.status(201).json({ user: publicUser(user) });
});

authRouter.post("/login", credentialsLimiter, async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid input" });
    return;
  }
  const user = db.read((d) => d.users.find((u) => u.email === parsed.data.email));
  // Always run the hash check, so response time does not reveal whether the email exists.
  const ok = await verifyPassword(parsed.data.password, user?.passwordHash ?? "scrypt$AAAA$AAAA");
  if (!user || !ok) {
    res.status(401).json({ error: "Email or password is incorrect." });
    return;
  }
  startSession(res, user.id);
  res.json({ user: publicUser(user) });
});

authRouter.post("/logout", (req, res) => {
  const token = req.cookies?.[SESSION_COOKIE];
  if (typeof token === "string") {
    const hash = sha256(token);
    db.write((d) => {
      d.sessions = d.sessions.filter((s) => s.tokenHash !== hash);
    });
  }
  res.clearCookie(SESSION_COOKIE, { path: "/" });
  res.json({ ok: true });
});

authRouter.get("/me", (req, res) => {
  res.json({ user: req.user ?? null });
});
