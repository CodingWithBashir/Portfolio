import type { Metadata } from "next";
import { apiGet } from "@/lib/server-api";
import { ghostBtn } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Subscribers", robots: { index: false } };

export default async function SubscribersPage() {
  const { data } = await apiGet<{ subscribers: { id: string; email: string; active: boolean; createdAt: string }[] }>("/api/admin/subscribers");
  const all = data?.subscribers ?? [];
  const active = all.filter((s) => s.active);
  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold sm:text-4xl">Newsletter subscribers</h1>
          <p className="text-muted">{active.length} active · {all.length - active.length} unsubscribed</p>
        </div>
        {/* Plain link so the browser downloads the CSV with the admin session cookie. */}
        <a href="/api/admin/subscribers.csv" className={ghostBtn}>Download CSV</a>
      </header>
      <div className="overflow-x-auto rounded-3xl border border-line bg-surface">
        <table className="w-full min-w-[30rem] text-left text-sm">
          <thead className="text-muted">
            <tr>
              <th scope="col" className="px-5 py-3 font-semibold">Email</th>
              <th scope="col" className="px-5 py-3 font-semibold">Status</th>
              <th scope="col" className="px-5 py-3 font-semibold">Subscribed</th>
            </tr>
          </thead>
          <tbody>
            {all.map((s) => (
              <tr key={s.id} className="border-t border-line">
                <td className="px-5 py-3 font-mono">{s.email}</td>
                <td className="px-5 py-3">{s.active ? "Active" : "Unsubscribed"}</td>
                <td className="px-5 py-3 text-muted">{new Date(s.createdAt).toLocaleDateString("en-GB", { timeZone: "Africa/Kigali" })}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {all.length === 0 && <p className="p-10 text-center text-muted">No subscribers yet.</p>}
      </div>
    </div>
  );
}
