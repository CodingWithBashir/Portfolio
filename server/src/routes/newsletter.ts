import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { z } from "zod";
import { db } from "../lib/db.js";
import { newId, newSessionToken } from "../lib/security.js";

export const newsletterRouter = Router();

const limiter = rateLimit({ windowMs: 10 * 60 * 1000, limit: 10, standardHeaders: "draft-7", legacyHeaders: false });

const schema = z.object({
  email: z.email("Please enter a valid email").max(120).transform((e) => e.toLowerCase()),
});

newsletterRouter.post("/", limiter, (req, res) => {
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Please enter a valid email." });
    return;
  }
  const email = parsed.data.email;
  db.write((d) => {
    const existing = d.subscribers.find((s) => s.email === email);
    if (existing) {
      existing.active = true;
    } else {
      d.subscribers.push({
        id: newId(),
        email,
        token: newSessionToken(),
        active: true,
        createdAt: new Date().toISOString(),
      });
    }
  });
  // Same answer whether or not the address was new, so the form cannot be used to probe the list.
  res.status(201).json({ ok: true });
});

/** One-click unsubscribe. The token is unguessable and unique to each subscriber. */
newsletterRouter.get("/unsubscribe", (req, res) => {
  const token = typeof req.query.token === "string" ? req.query.token : "";
  const ok = db.write((d) => {
    const sub = token ? d.subscribers.find((s) => s.token === token) : undefined;
    if (!sub) return false;
    sub.active = false;
    return true;
  });
  res.json({ ok });
});
