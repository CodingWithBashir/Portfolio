// Shared shapes, mirrored from server/src/data/content.ts.
// Kept as plain types so the client bundle never imports server code.

export type Project = {
  slug: string;
  title: string;
  summary: string;
  category: "web" | "mobile" | "ai" | "saas" | "school";
  year: number;
  role: string;
  stack: string[];
  featured: boolean;
  liveUrl?: string;
  repoUrl?: string;
  caseStudy: { problem: string; approach: string[]; outcome: string[] };
  accent: "lime" | "sky" | "amber" | "rose";
};

export type Course = {
  slug: string;
  title: string;
  summary: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  lessons: number;
  durationHours: number;
  track: string;
  free: true;
};

export type Certificate = {
  id: string;
  title: string;
  issuer: string;
  year: number;
  verifyUrl?: string;
};

export type Service = {
  id: string;
  title: string;
  description: string;
  startingAt: string;
  points: string[];
};

export const CATEGORY_LABELS: Record<Project["category"] | "all", string> = {
  all: "All",
  web: "Web",
  mobile: "Mobile",
  ai: "AI / ML",
  saas: "SaaS",
  school: "School",
};
