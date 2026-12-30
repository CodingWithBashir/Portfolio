import { Router } from "express";
import { db } from "../lib/db.js";

export const projectsRouter = Router();

projectsRouter.get("/", (req, res) => {
  const category = typeof req.query.category === "string" ? req.query.category : "all";
  const projects = db.read((d) =>
    d.projects
      .filter((p) => p.published)
      .filter((p) => category === "all" || p.category === category),
  );
  res.json({ projects });
});

projectsRouter.get("/:slug", (req, res) => {
  const project = db.read((d) => d.projects.find((p) => p.slug === req.params.slug && p.published));
  if (!project) {
    res.status(404).json({ error: "Project not found" });
    return;
  }
  res.json({ project });
});
