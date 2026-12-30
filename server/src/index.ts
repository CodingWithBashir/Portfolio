import express from "express";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import { contactRouter } from "./routes/contact.js";
import { contentRouter } from "./routes/content.js";

const app = express();
const port = Number(process.env.PORT ?? 4000);
const isProd = process.env.NODE_ENV === "production";

app.disable("x-powered-by");
app.set("trust proxy", 1);

app.use(
  helmet({
    contentSecurityPolicy: false, // the Next.js client sets its own CSP
    crossOriginResourcePolicy: { policy: "same-site" },
  }),
);

// Only the site itself (and local dev) may call the API from a browser.
const allowedOrigins = (process.env.CORS_ORIGINS ?? "http://localhost:3000")
  .split(",")
  .map((o) => o.trim());
app.use(cors({ origin: allowedOrigins, methods: ["GET", "POST"] }));

app.use(express.json({ limit: "16kb" }));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, env: isProd ? "production" : "development" });
});

app.use("/api", contentRouter);
app.use(
  "/api/contact",
  rateLimit({
    windowMs: 10 * 60 * 1000,
    limit: 5,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: { error: "Too many messages. Please try again in a few minutes." },
  }),
);
app.use("/api/contact", contactRouter);

app.use((_req, res) => {
  res.status(404).json({ error: "Not found" });
});

app.use(
  (
    err: Error,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction,
  ) => {
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  },
);

app.listen(port, "0.0.0.0", () => {
  console.log(`API listening on http://0.0.0.0:${port}`);
});
