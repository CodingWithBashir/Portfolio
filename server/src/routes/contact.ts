import { Router } from "express";
import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { z } from "zod";

export const contactRouter = Router();

const messageSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(80),
  email: z.email("Please enter a valid email").max(120),
  topic: z.enum(["freelance", "full-time", "course", "consulting", "other"]),
  message: z.string().trim().min(20, "Tell me a little more (20+ characters)").max(3000),
  // Honeypot: real users never fill this. Bots often do.
  website: z.string().max(0).optional().default(""),
});

const dataDir = path.resolve(process.cwd(), "data");

contactRouter.post("/", async (req, res) => {
  const parsed = messageSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: "Please fix the highlighted fields.",
      fields: parsed.error.issues.map((i) => ({
        field: String(i.path[0] ?? "form"),
        message: i.message,
      })),
    });
    return;
  }

  const { website: _honeypot, ...data } = parsed.data;
  if (_honeypot) {
    // Pretend success so bots do not learn that they were caught.
    res.status(201).json({ ok: true });
    return;
  }

  const record = { ...data, receivedAt: new Date().toISOString() };

  // Persist locally (git-ignored). Swap for email/CRM later via CONTACT_WEBHOOK_URL.
  await mkdir(dataDir, { recursive: true });
  await appendFile(path.join(dataDir, "messages.ndjson"), JSON.stringify(record) + "\n");

  const webhook = process.env.CONTACT_WEBHOOK_URL;
  if (webhook) {
    try {
      await fetch(webhook, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(record),
        signal: AbortSignal.timeout(5000),
      });
    } catch (err) {
      console.error("Contact webhook failed", err);
    }
  }

  res.status(201).json({ ok: true });
});
