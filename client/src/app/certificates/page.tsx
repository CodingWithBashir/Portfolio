import type { Metadata } from "next";
import { ArrowUpRight, Award } from "lucide-react";
import { api } from "@/lib/server-api";
import { SectionHeading } from "@/components/section-heading";

export const metadata: Metadata = {
  title: "Certificates",
  description: "Verified certificates and credentials.",
  alternates: { canonical: "/certificates" },
};

export default async function CertificatesPage() {
  const { certificates } = await api.certificates();
  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <SectionHeading eyebrow="Credentials" title="Certificates">
        Certificates I have earned. Where a verification link exists, you can check it directly.
      </SectionHeading>

      <ul className="grid gap-4 sm:grid-cols-2">
        {certificates.map((c) => (
          <li key={c.id} className="flex flex-col gap-4 rounded-3xl border border-line bg-surface p-6">
            <Award className="size-6 text-accent" aria-hidden />
            <h2 className="text-lg font-semibold">{c.title}</h2>
            <p className="text-sm text-muted">{c.issuer} · {c.year}</p>
            {c.verifyUrl ? (
              <a href={c.verifyUrl} target="_blank" rel="noopener noreferrer" className="mt-auto inline-flex items-center gap-1 text-sm font-semibold text-accent underline-offset-4 hover:underline">
                Verify certificate <ArrowUpRight className="size-4" aria-hidden />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            ) : (
              <span className="mt-auto text-sm text-muted">Verification link not published</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
