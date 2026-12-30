import { Router } from "express";
import { z } from "zod";
import { db } from "../lib/db.js";
import { newId } from "../lib/security.js";

export const contactRouter = Router();

const messageSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(80),
  email: z.email("Please enter a valid email").max(120),
  topic: z.enum(["freelance", "full-time", "course", "consulting", "other"]),
  message: z.string().trim().min(20, "Tell me a little more (20+ characters)").max(3000),
  // Honeypot: people never fill this in, bots often do.
  website: z.string().max(0).optional().default(""),
});

contactRouter.post("/", async (req, res) => {
  const parsed = messageSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: "Please fix the highlighted fields.",
      fields: parsed.error.issues.map((i) => ({ field: String(i.path[0] ?? "form"), message: i.message })),
    });
    return;
  }

  const { website, ...data } = parsed.data;
  if (website) {
    // Pretend success so bots cannot tell they were caught.
    res.status(201).json({ ok: true });
    return;
  }

  const record = { id: newId(), ...data, receivedAt: new Date().toISOString(), read: false };
  db.write((d) => d.messages.push(record));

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
