import type { Metadata } from "next";
import Link from "next/link";
import { apiGet } from "@/lib/server-api";

export const metadata: Metadata = { title: "Unsubscribe", robots: { index: false } };

export default async function UnsubscribePage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  const r = token
    ? await apiGet<{ ok: boolean }>(`/api/newsletter/unsubscribe?token=${encodeURIComponent(token)}`)
    : null;
  const ok = !!r?.data?.ok;

  return (
    <div className="mx-auto max-w-xl space-y-4 px-4 py-24 text-center sm:px-6">
      <h1 className="text-3xl font-bold">{ok ? "You are unsubscribed" : "This link is not valid"}</h1>
      <p className="text-muted">
        {ok ? "You will not receive any more emails from this list." : "It may have expired or been used already."}
      </p>
      <Link href="/" className="inline-flex rounded-full bg-accent px-5 py-2.5 font-semibold text-accent-ink">Back to home</Link>
    </div>
  );
}
