import type { Metadata } from "next";
import Link from "next/link";
import { apiGet } from "@/lib/server-api";
import { PrintButton } from "@/components/print-button";

type Props = { params: Promise<{ code: string }> };

type Cert = { code: string; recipientName: string; courseTitle: string; issuedAt: string };

export const metadata: Metadata = {
  title: "Verify certificate",
  description: "Check that a CodingWithBashir certificate is genuine.",
  robots: { index: false },
};

export default async function VerifyPage({ params }: Props) {
  const { code } = await params;
  const r = await apiGet<Cert>(`/api/verify/${encodeURIComponent(code)}`);
  const cert = r.data;

  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 py-16 sm:px-6">
      {!cert ? (
        <div className="space-y-4 rounded-3xl border border-line bg-surface p-10 text-center">
          <h1 className="text-3xl font-bold">We could not verify this code</h1>
          <p className="text-muted">Check the code for typos. Codes are not case-sensitive, but every character matters.</p>
          <Link href="/courses" className="inline-flex rounded-full bg-accent px-5 py-2.5 font-semibold text-accent-ink">Browse courses</Link>
        </div>
      ) : (
        <>
          <p role="status" className="rounded-full border border-accent/50 px-4 py-2 text-center font-mono text-sm text-accent">✓ Verified certificate</p>
          <article aria-labelledby="cert-title" className="print-area space-y-8 rounded-3xl border border-line bg-surface p-8 text-center sm:p-14">
            <p className="font-mono text-xs uppercase tracking-[0.3em] text-muted">Certificate of completion</p>
            <h1 id="cert-title" className="text-4xl font-bold sm:text-5xl">{cert.recipientName}</h1>
            <p className="text-lg text-muted">has successfully completed</p>
            <p className="font-display text-2xl font-semibold text-accent sm:text-3xl">{cert.courseTitle}</p>
            <dl className="grid gap-4 border-t border-line pt-8 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-muted">Issued on</dt>
                <dd className="font-semibold">{new Date(cert.issuedAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Kigali" })}</dd>
              </div>
              <div>
                <dt className="text-muted">Certificate code</dt>
                <dd className="font-mono font-semibold">{cert.code}</dd>
              </div>
            </dl>
            <p className="text-xs text-muted">Issued by CodingWithBashir</p>
          </article>
          <div className="flex justify-center print:hidden">
            <PrintButton />
          </div>
        </>
      )}
    </div>
  );
}
