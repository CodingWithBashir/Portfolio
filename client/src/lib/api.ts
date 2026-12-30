import type { Certificate, Course, Project, Service } from "./types";

/**
 * Server components call the Express API directly over the internal network.
 * The browser never sees this URL; client code uses relative /api/* paths instead.
 */
const API_BASE = process.env.API_INTERNAL_URL ?? "http://localhost:4000";

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`API ${path} failed with ${res.status}`);
  }
  return (await res.json()) as T;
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
    cvPath: string;
    siteUrl: string;
    socials: { label: string; url: string }[];
    stack: string[];
  };
  stats: { value: string; label: string }[];
  services: Service[];
};

export const api = {
  profile: () => getJson<ProfileResponse>("/api/profile"),
  projects: (category?: string) =>
    getJson<{ projects: Project[] }>(
      `/api/projects${category && category !== "all" ? `?category=${encodeURIComponent(category)}` : ""}`,
    ),
  project: (slug: string) => getJson<{ project: Project }>(`/api/projects/${encodeURIComponent(slug)}`),
  courses: () => getJson<{ courses: Course[] }>("/api/courses"),
  certificates: () => getJson<{ certificates: Certificate[] }>("/api/certificates"),
};
