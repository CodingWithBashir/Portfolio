import Link from "next/link";
import { NewsletterForm } from "./newsletter-form";
import { api } from "@/lib/server-api";

const FALLBACK = {
  name: "Bashir",
  tagline: "Full-stack developer and AI engineer.",
  availability: "Open to new work",
  email: "bashirfullstack3@gmail.com",
  location: "Kigali, Rwanda",
  github: "https://github.com/CodingWithBashir",
};

export async function SiteFooter() {
  // The footer must never break a page, so fall back if the API is unreachable.
  const p = await api
    .profile()
    .then((r) => r.profile)
    .catch(() => null);
  const info = p ?? FALLBACK;
  const year = new Date().getFullYear();

  return (
    <footer className="mt-24 border-t border-line">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.3fr_0.7fr_0.7fr_1fr] lg:px-8">
        <div className="space-y-4">
          <p className="font-display text-xl font-semibold">{info.name}</p>
          <p className="max-w-sm text-muted">{info.tagline}</p>
          <p className="inline-flex items-center gap-2 text-sm text-muted">
            <span aria-hidden className="size-2 rounded-full bg-accent" />
            {info.availability}
          </p>
        </div>

        <nav aria-label="Footer" className="grid grid-cols-2 gap-3 text-sm content-start">
          <Link className="text-muted hover:text-fg" href="/projects">Work</Link>
          <Link className="text-muted hover:text-fg" href="/courses">Courses</Link>
          <Link className="text-muted hover:text-fg" href="/certificates">Certificates</Link>
          <Link className="text-muted hover:text-fg" href="/contact">Contact</Link>
          <Link className="text-muted hover:text-fg" href="/login">Log in</Link>
          <Link className="text-muted hover:text-fg" href="/dashboard">Dashboard</Link>
        </nav>

        <div className="space-y-3 text-sm">
          <p className="font-mono text-xs uppercase tracking-widest text-muted">Elsewhere</p>
          <a className="block break-all text-muted hover:text-fg" href={`mailto:${info.email}`}>{info.email}</a>
          <a className="block text-muted hover:text-fg" href={info.github} rel="noopener noreferrer" target="_blank">
            GitHub
          </a>
          <p className="text-muted">{info.location}</p>
        </div>

        <div>
          <NewsletterForm />
        </div>
      </div>
      <div className="border-t border-line">
        <p className="mx-auto max-w-7xl px-4 py-6 font-mono text-xs text-muted sm:px-6 lg:px-8">
          © {year} CodingWithBashir. Built with Next.js, Tailwind and Node.js.
        </p>
      </div>
    </footer>
  );
}
