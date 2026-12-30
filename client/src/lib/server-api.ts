import "server-only";
import { cookies } from "next/headers";
import type { Certificate, Project, Service } from "./types";

/**
 * Server-side API access for Server Components. Forwards the visitor's session cookie,
 * so the Express API sees the same logged-in user the browser does.
 */
const API_BASE = process.env.API_INTERNAL_URL ?? "http://localhost:4000";

export type SessionUser = { id: string; name: string; email: string; role: "user" | "admin" };

async function cookieHeader(): Promise<Record<string, string>> {
  const jar = await cookies();
  const value = jar.get("cwb_session")?.value;
  return value ? { cookie: `cwb_session=${value}` } : {};
}

export async function apiGet<T>(path: string): Promise<{ status: number; data: T | null; error?: string }> {
  const res = await fetch(`${API_BASE}${path}`, { cache: "no-store", headers: await cookieHeader() });
  const body = (await res.json().catch(() => null)) as (T & { error?: string }) | null;
  if (!res.ok) return { status: res.status, data: null, error: body?.error };
  return { status: res.status, data: body as T };
}

export async function getMe(): Promise<SessionUser | null> {
  const r = await apiGet<{ user: SessionUser | null }>("/api/auth/me");
  return r.data?.user ?? null;
}

export async function requireApiData<T>(path: string): Promise<T> {
  const r = await apiGet<T>(path);
  if (!r.data) throw new Error(`API ${path} failed with ${r.status}`);
  return r.data;
}

export type ProfileResponse = {
  profile: {
    name: string;
    handle: string;
    headline: string;
    tagline: string;
    location: string;
    availability: string;
    email: string;
    siteUrl: string;
    github: string;
    socials: { label: string; url: string }[];
    stack: string[];
  };
  stats: { value: string; label: string }[];
  services: Service[];
};

export type CourseCard = {
  slug: string;
  title: string;
  summary: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  track: string;
  lessonCount: number;
  totalMinutes: number;
  thumbnailUrl: string | null;
  rating: number | null;
  reviewCount: number;
};

export const api = {
  profile: () => requireApiData<ProfileResponse>("/api/profile"),
  projects: () => requireApiData<{ projects: Project[] }>("/api/projects"),
  project: (slug: string) => apiGet<{ project: Project }>(`/api/projects/${encodeURIComponent(slug)}`),
  courses: () => requireApiData<{ courses: CourseCard[] }>("/api/courses"),
  certificates: () => requireApiData<{ certificates: Certificate[] }>("/api/certificates"),
};
