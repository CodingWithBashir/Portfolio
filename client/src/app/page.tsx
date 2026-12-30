import Link from "next/link";
import { ArrowRight, Code2, Mail, MapPin, Sparkles } from "lucide-react";
import { api } from "@/lib/server-api";
import { ProjectCard } from "@/components/project-card";
import { SectionHeading } from "@/components/section-heading";
import { LocalClock } from "@/components/local-clock";

export default async function HomePage() {
  const [{ profile, stats, services }, { projects }, { courses }] = await Promise.all([
    api.profile(),
    api.projects(),
    api.courses(),
  ]);
  const featured = projects.filter((p) => p.featured);

  return (
    <>
      {/* Hero: bento on desktop, stacked on mobile */}
      <section aria-labelledby="hero-title" className="mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 sm:pt-16 lg:px-8">
        <div className="grid auto-rows-auto gap-4 md:grid-cols-6 lg:auto-rows-[minmax(10rem,auto)]">
          {/* Identity tile */}
          <div className="animate-rise relative overflow-hidden rounded-3xl border border-line bg-surface p-6 sm:p-10 md:col-span-4 md:row-span-2">
            <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 size-96 rounded-full bg-accent/15 blur-3xl" />
            <div className="relative flex h-full flex-col justify-between gap-10">
              <div className="space-y-6">
                <p className="inline-flex items-center gap-2 rounded-full border border-line px-3 py-1 font-mono text-xs text-muted">
                  <span aria-hidden className="size-2 rounded-full bg-accent animate-pulse-dot" />
                  {profile.availability}
                </p>
                <div className="space-y-4">
                  <p className="font-mono text-sm text-accent">Hi, I&apos;m {profile.name} →</p>
                  <h1 id="hero-title" className="text-5xl font-bold leading-[1.02] sm:text-6xl lg:text-7xl">
                    I build fast, accessible <span className="text-accent">products</span> that people use.
                  </h1>
                  <p className="max-w-xl text-lg text-muted">{profile.tagline}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link href="/projects" className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 font-semibold text-accent-ink transition-transform hover:-translate-y-0.5">
                  See my work <ArrowRight className="size-4" aria-hidden />
                </Link>
                <Link href="/contact" className="inline-flex items-center gap-2 rounded-full border border-line px-6 py-3 font-semibold transition-colors hover:border-accent hover:text-accent">
                  <Mail className="size-4" aria-hidden /> Start a project
                </Link>
              </div>
            </div>
          </div>

          {/* Local time + location */}
          <div className="animate-rise flex flex-col justify-between gap-6 rounded-3xl border border-line bg-surface p-6 md:col-span-2" style={{ animationDelay: "80ms" }}>
            <p className="inline-flex items-center gap-2 text-sm text-muted">
              <MapPin className="size-4" aria-hidden /> {profile.location}
            </p>
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-muted">Local time</p>
              <LocalClock />
            </div>
          </div>

          {/* Stat tiles */}
          {stats.slice(0, 2).map((s, i) => (
            <div key={s.label} className="animate-rise flex flex-col justify-between gap-4 rounded-3xl border border-line bg-surface p-6 md:col-span-1" style={{ animationDelay: `${160 + i * 80}ms` }}>
              <p className="font-display text-4xl font-bold tabular-nums">{s.value}</p>
              <p className="text-sm text-muted">{s.label}</p>
            </div>
          ))}

          {/* Stack tile */}
          <div className="animate-rise rounded-3xl border border-line bg-surface p-6 md:col-span-3" style={{ animationDelay: "240ms" }}>
            <p className="mb-4 font-mono text-xs uppercase tracking-widest text-muted">Core stack</p>
            <ul className="flex flex-wrap gap-2">
              {profile.stack.map((t) => (
                <li key={t} className="rounded-full border border-line px-3 py-1.5 text-sm">{t}</li>
              ))}
            </ul>
          </div>

          {/* Featured project tile */}
          {featured[0] && (
            <div className="animate-rise md:col-span-3" style={{ animationDelay: "320ms" }}>
              <ProjectCard project={featured[0]} />
            </div>
          )}
        </div>
      </section>

      {/* Services */}
      <section id="services" aria-labelledby="services-title" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <SectionHeading eyebrow="How I can help" title="Services" id="services-title">
          Clear scopes and honest starting prices. Every quote is discussed before any work begins.
        </SectionHeading>
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {services.map((s) => (
            <li key={s.id} className="flex flex-col gap-4 rounded-3xl border border-line bg-surface p-6 transition-colors hover:border-accent/60">
              <Sparkles className="size-5 text-accent" aria-hidden />
              <h3 className="text-xl font-semibold">{s.title}</h3>
              <p className="text-sm text-muted">{s.description}</p>
              <ul className="mt-auto space-y-1.5 text-sm text-muted">
                {s.points.map((p) => (
                  <li key={p} className="flex gap-2"><span aria-hidden className="text-accent">✓</span>{p}</li>
                ))}
              </ul>
              <p className="border-t border-line pt-4 font-mono text-sm">{s.startingAt}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Work */}
      <section aria-labelledby="work-title" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Selected work"
          title="Projects I'm proud of"
          id="work-title"
          action={
            <Link href="/projects" className="inline-flex items-center gap-1 font-semibold text-accent underline-offset-4 hover:underline">
              All projects <ArrowRight className="size-4" aria-hidden />
            </Link>
          }
        />
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {featured.slice(1).concat(projects.filter((p) => !p.featured)).slice(0, 3).map((p) => (
            <ProjectCard key={p.slug} project={p} />
          ))}
        </div>
      </section>

      {/* Courses */}
      <section aria-labelledby="courses-title" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Learn with me"
          title="Free courses"
          id="courses-title"
          action={
            <Link href="/courses" className="inline-flex items-center gap-1 font-semibold text-accent underline-offset-4 hover:underline">
              Browse courses <ArrowRight className="size-4" aria-hidden />
            </Link>
          }
        >
          Project-based lessons with no paywall.
        </SectionHeading>
        <ul className="grid gap-4 md:grid-cols-3">
          {courses.map((c) => (
            <li key={c.slug} className="relative flex flex-col gap-3 rounded-3xl border border-line bg-surface p-6 transition-colors hover:border-accent/60">
              <p className="font-mono text-xs text-accent">{c.track} · {c.level}</p>
              <h3 className="text-xl font-semibold">
                <Link href={`/courses/${c.slug}`} className="after:absolute after:inset-0 after:content-[&apos;&apos;]">{c.title}</Link>
              </h3>
              <p className="text-sm text-muted">{c.summary}</p>
              <p className="mt-auto pt-2 font-mono text-xs text-muted">{c.lessonCount} lessons · {c.totalMinutes} min · Free</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Closing CTA */}
      <section aria-labelledby="cta-title" className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[2rem] bg-accent p-8 text-accent-ink sm:p-14">
          <div className="max-w-2xl space-y-6">
            <h2 id="cta-title" className="text-4xl font-bold sm:text-5xl">Have something to build?</h2>
            <p className="text-lg opacity-85">Tell me about the problem, your timeline and your budget. I reply within 24 hours.</p>
            <div className="flex flex-wrap gap-3">
              <Link href="/contact" className="inline-flex items-center gap-2 rounded-full bg-accent-ink px-6 py-3 font-semibold text-accent transition-transform hover:-translate-y-0.5">
                Start a conversation <ArrowRight className="size-4" aria-hidden />
              </Link>
              <a href="https://github.com/CodingWithBashir" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-current px-6 py-3 font-semibold">
                <Code2 className="size-4" aria-hidden /> GitHub
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
