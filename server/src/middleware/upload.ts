import multer from "multer";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { newId } from "../lib/security.js";

export const UPLOAD_DIR = process.env.UPLOAD_DIR ?? path.resolve(process.cwd(), "uploads");
mkdirSync(UPLOAD_DIR, { recursive: true });

/** Allowed types. The extension is chosen from this list, never taken from the user. */
export const ALLOWED: Record<string, { ext: string; kind: "pdf" | "video" | "image" }> = {
  "application/pdf": { ext: ".pdf", kind: "pdf" },
  "video/mp4": { ext: ".mp4", kind: "video" },
  "video/webm": { ext: ".webm", kind: "video" },
  "image/png": { ext: ".png", kind: "image" },
  "image/jpeg": { ext: ".jpg", kind: "image" },
  "image/webp": { ext: ".webp", kind: "image" },
};

export const MAX_UPLOAD_MB = Number(process.env.MAX_UPLOAD_MB ?? 500);

export const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOAD_DIR,
    filename: (_req, file, cb) => {
      const ext = ALLOWED[file.mimetype]?.ext ?? "";
      cb(null, `${newId()}${ext}`);
    },
  }),
  limits: { fileSize: MAX_UPLOAD_MB * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED[file.mimetype]) {
      cb(new Error("Unsupported file type. Use PDF, MP4, WebM, PNG, JPG or WebP."));
      return;
    }
    cb(null, true);
  },
});
