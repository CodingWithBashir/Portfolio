import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-start gap-6 px-4 py-32 sm:px-6">
      <p className="font-mono text-sm text-accent">404</p>
      <h1 className="text-4xl font-bold sm:text-5xl">This page is not here.</h1>
      <p className="text-lg text-muted">The link may be out of date, or the page moved.</p>
      <Link href="/" className="rounded-full bg-accent px-6 py-3 font-semibold text-accent-ink">Back to home</Link>
    </div>
  );
}
