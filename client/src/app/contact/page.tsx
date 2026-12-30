import type { Metadata } from "next";
import { Clock, Mail, MapPin, MessageCircle } from "lucide-react";
import { api } from "@/lib/server-api";
import { ContactForm } from "@/components/contact-form";

export const metadata: Metadata = {
  title: "Contact",
  description: "Start a project, ask about a course, or book a technical consultation.",
  alternates: { canonical: "/contact" },
};

const TOPICS = ["freelance", "full-time", "course", "consulting", "other"] as const;

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ topic?: string }>;
}) {
  const { topic } = await searchParams;
  const defaultTopic = (TOPICS as readonly string[]).includes(topic ?? "")
    ? (topic as (typeof TOPICS)[number])
    : undefined;
  const { profile } = await api.profile();

  return (
    <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_1.1fr] lg:px-8">
      <div className="space-y-8">
        <div className="space-y-4">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">Contact</p>
          <h1 className="text-4xl font-bold sm:text-5xl">Let&apos;s talk about your project</h1>
          <p className="text-lg text-muted">
            Share the problem, your timeline and a rough budget. I will reply with next steps, or tell you honestly if I am not the right fit.
          </p>
        </div>

        <ul className="space-y-4 text-muted">
          <li className="flex gap-3"><Mail className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden /><a className="break-all hover:text-fg" href={`mailto:${profile.email}`}>{profile.email}</a></li>
          <li className="flex gap-3"><MapPin className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden />{profile.location}, working globally</li>
          <li className="flex gap-3"><Clock className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden />Mon–Fri 8:00–18:00 · Sat 10:00–14:00 · Sun closed (Kigali time)</li>
          <li className="flex gap-3"><MessageCircle className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden />Replies usually within 24 hours</li>
        </ul>
      </div>

      <ContactForm defaultTopic={defaultTopic} />
    </div>
  );
}
