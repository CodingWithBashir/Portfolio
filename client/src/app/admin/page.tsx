import type { Metadata } from "next";
import Link from "next/link";
import { apiGet } from "@/lib/server-api";

export const metadata: Metadata = { title: "Admin overview", robots: { index: false } };

type Stats = {
  users: number;
  enrollments: number;
  completions: number;
  certificates: number;
  messages: number;
  unreadMessages: number;
  subscribers: number;
  reviews: number;
  projects: number;
  courses: number;
  totalViews: number;
  topPages: { path: string; count: number }[];
};

export default async function AdminOverview() {
  const { data } = await apiGet<{ stats: Stats }>("/api/admin/stats");
  const s = data?.stats;
  if (!s) return <p className="text-muted">Could not load stats.</p>;

  const cards = [
    { label: "Learners", value: s.users },
    { label: "Enrolments", value: s.enrollments },
    { label: "Completed courses", value: s.completions },
    { label: "Certificates issued", value: s.certificates },
    { label: "Unread messages", value: s.unreadMessages, href: "/admin/messages" },
    { label: "Newsletter subscribers", value: s.subscribers, href: "/admin/subscribers" },
    { label: "Page views", value: s.totalViews },
    { label: "Published courses", value: s.courses, href: "/admin/courses" },
  ];

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold sm:text-4xl">Overview</h1>
        <p className="text-muted">Everything you manage, in one place.</p>
      </header>

      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => {
          const body = (
            <>
              <p className="font-display text-4xl font-bold tabular-nums">{c.value}</p>
              <p className="mt-1 text-sm text-muted">{c.label}</p>
            </>
          );
          return (
            <li key={c.label} className="rounded-3xl border border-line bg-surface p-6">
              {c.href ? <Link href={c.href} className="block rounded-xl hover:text-accent">{body}</Link> : body}
            </li>
          );
        })}
      </ul>

      <section aria-labelledby="top-pages" className="rounded-3xl border border-line bg-surface p-6 sm:p-8">
        <h2 id="top-pages" className="mb-4 text-xl font-bold">Most viewed pages</h2>
        {s.topPages.length === 0 ? (
          <p className="text-muted">No views recorded yet.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="text-muted">
              <tr>
                <th scope="col" className="py-2 font-semibold">Page</th>
                <th scope="col" className="py-2 text-right font-semibold">Views</th>
              </tr>
            </thead>
            <tbody>
              {s.topPages.map((p) => (
                <tr key={p.path} className="border-t border-line">
                  <td className="py-3 font-mono">{p.path}</td>
                  <td className="py-3 text-right tabular-nums">{p.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
