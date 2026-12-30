import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { attachUser } from "./middleware/auth.js";
import { seed } from "./lib/seed.js";
import { adminRouter } from "./routes/admin.js";
import { authRouter } from "./routes/auth.js";
import { contactRouter } from "./routes/contact.js";
import { contentRouter } from "./routes/content.js";
import { coursesRouter, dashboardRouter, filesRouter, verifyRouter } from "./routes/courses.js";
import { newsletterRouter } from "./routes/newsletter.js";
import { projectsRouter } from "./routes/projects.js";

const port = Number(process.env.PORT ?? 4000);
const app = express();

app.disable("x-powered-by");
app.set("trust proxy", 1);

app.use(
  helmet({
    contentSecurityPolicy: false, // the Next.js client sets its own policy
    crossOriginResourcePolicy: { policy: "same-site" },
  }),
);

// Browsers only reach this API through the Next.js proxy, so CORS is for direct tools and local dev.
const allowedOrigins = (process.env.CORS_ORIGINS ?? "http://localhost:3000").split(",").map((o) => o.trim());
app.use(cors({ origin: allowedOrigins, credentials: true, methods: ["GET", "POST", "PUT", "PATCH", "DELETE"] }));

app.use(express.json({ limit: "64kb" }));
app.use(cookieParser());
app.use(attachUser);

app.get("/api/health", (_req, res) => res.json({ ok: true }));

app.use("/api", contentRouter);
app.use("/api/auth", authRouter);
app.use("/api/projects", projectsRouter);
app.use("/api/courses", coursesRouter);
app.use("/api/dashboard", dashboardRouter);
app.use("/api/verify", verifyRouter);
app.use("/api/files", filesRouter);
app.use("/api/contact", contactRouter);
app.use("/api/newsletter", newsletterRouter);
app.use("/api/admin", adminRouter);

app.use((_req, res) => {
  res.status(404).json({ error: "Not found" });
});

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({ error: "Something went wrong. Please try again." });
});

seed()
  .then(() => {
    app.listen(port, "0.0.0.0", () => console.log(`API listening on http://0.0.0.0:${port}`));
  })
  .catch((err) => {
    console.error("Startup failed", err);
    process.exit(1);
  });
