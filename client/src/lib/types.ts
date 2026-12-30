// Shared shapes, mirrored from the server. Plain types only, so no server code reaches the client bundle.

export type ProjectCategory = "web" | "mobile" | "ai" | "saas" | "desktop" | "school";

export type Project = {
  slug: string;
  title: string;
  summary: string;
  category: ProjectCategory;
  year: number;
  role: string;
  stack: string[];
  featured: boolean;
  published: boolean;
  liveUrl?: string;
  repoUrl?: string;
  caseStudy: { problem: string; approach: string[]; outcome: string[] };
  accent: "lime" | "sky" | "amber" | "rose";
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

export const CATEGORY_LABELS: Record<ProjectCategory | "all", string> = {
  all: "All",
  web: "Web",
  mobile: "Mobile",
  ai: "AI / ML",
  saas: "SaaS",
  desktop: "Desktop",
  school: "Learning",
};

export const CATEGORY_ORDER: (ProjectCategory | "all")[] = ["all", "ai", "web", "saas", "mobile", "desktop", "school"];
