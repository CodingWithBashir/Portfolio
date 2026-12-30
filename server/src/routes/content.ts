import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { certificates, profile, services, stats } from "../data/content.js";
import { db } from "../lib/db.js";

export const contentRouter = Router();

contentRouter.get("/profile", (_req, res) => {
  res.json({ profile, stats, services });
});

contentRouter.get("/certificates", (_req, res) => {
  res.json({ certificates });
});

/** Privacy-light page views: a counter per path, no cookies, no IP storage. */
const viewLimiter = rateLimit({ windowMs: 60 * 1000, limit: 60, standardHeaders: "draft-7", legacyHeaders: false });

contentRouter.post("/analytics/view", viewLimiter, (req, res) => {
  const raw = typeof req.body?.path === "string" ? req.body.path : "";
  const path = raw.split("?")[0].slice(0, 120);
  if (!path.startsWith("/") || path.startsWith("/api") || path.startsWith("/admin")) {
    res.status(204).end();
    return;
  }
  db.write((d) => {
    d.pageViews[path] = (d.pageViews[path] ?? 0) + 1;
  });
  res.status(204).end();
});
