import { Router } from "express";
import {
  certificates,
  courses,
  profile,
  projects,
  services,
  stats,
} from "../data/content.js";

export const contentRouter = Router();

contentRouter.get("/profile", (_req, res) => {
  res.json({ profile, stats, services });
});

contentRouter.get("/projects", (req, res) => {
  const category = typeof req.query.category === "string" ? req.query.category : undefined;
  const list = category && category !== "all"
    ? projects.filter((p) => p.category === category)
    : projects;
  res.json({ projects: list });
});

contentRouter.get("/projects/:slug", (req, res) => {
  const project = projects.find((p) => p.slug === req.params.slug);
  if (!project) {
    res.status(404).json({ error: "Project not found" });
    return;
  }
  res.json({ project });
});

contentRouter.get("/courses", (_req, res) => {
  res.json({ courses });
});

contentRouter.get("/certificates", (_req, res) => {
  res.json({ certificates });
});
