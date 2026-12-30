import type { NextFunction, Request, Response } from "express";
import { db, type Role } from "../lib/db.js";
import { sha256 } from "../lib/security.js";

export const SESSION_COOKIE = "cwb_session";
export const SESSION_DAYS = 30;

export type PublicUser = { id: string; name: string; email: string; role: Role };

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: PublicUser;
    }
  }
}

/** Reads the session cookie and attaches the user (if any) to the request. */
export function attachUser(req: Request, _res: Response, next: NextFunction) {
  const token = req.cookies?.[SESSION_COOKIE];
  if (typeof token !== "string" || token.length < 20) return next();

  const tokenHash = sha256(token);
  const user = db.read((d) => {
    const session = d.sessions.find((s) => s.tokenHash === tokenHash);
    if (!session || session.expiresAt < Date.now()) return null;
    return d.users.find((u) => u.id === session.userId) ?? null;
  });

  if (user) {
    req.user = { id: user.id, name: user.name, email: user.email, role: user.role };
  }
  next();
}

export function requireUser(req: Request, res: Response, next: NextFunction) {
  if (!req.user) {
    res.status(401).json({ error: "Please log in to continue." });
    return;
  }
  next();
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (!req.user) {
    res.status(401).json({ error: "Please log in to continue." });
    return;
  }
  if (req.user.role !== "admin") {
    res.status(403).json({ error: "Admins only." });
    return;
  }
  next();
}
