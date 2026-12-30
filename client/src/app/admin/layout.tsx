import type { Metadata } from "next";
import Link from "next/link";
import { requireAdminPage } from "@/lib/server-guard";
import { AdminNav } from "@/components/admin/admin-nav";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdminPage("/admin");
  return (
    <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[14rem_1fr] lg:px-8">
      <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
        <p className="font-mono text-xs uppercase tracking-widest text-accent">Admin</p>
        <AdminNav />
        <Link href="/" className="block text-sm text-muted hover:text-fg">← View site</Link>
      </aside>
      <div className="min-w-0 space-y-8">{children}</div>
    </div>
  );
}
