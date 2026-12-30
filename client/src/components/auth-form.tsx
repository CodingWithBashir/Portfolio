"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useId, useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { call } from "@/lib/client-api";

const field =
  "w-full rounded-xl border border-line bg-bg px-4 py-3 text-fg placeholder:text-muted/70 focus:border-accent focus:outline-none aria-[invalid=true]:border-red-400";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const id = useId();
  const router = useRouter();
  const params = useSearchParams();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const next = safeNext(params.get("next"));

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget).entries());
    setPending(true);
    setError(null);
    const res = await call<{ user: unknown }>(mode === "login" ? "/api/auth/login" : "/api/auth/register", {
      method: "POST",
      body: data,
    });
    setPending(false);
    if (!res.ok) {
      setError(res.error ?? "Something went wrong. Please try again.");
      return;
    }
    router.push(next);
    router.refresh();
  }

  const isLogin = mode === "login";

  return (
    <div className="mx-auto w-full max-w-md space-y-8 rounded-3xl border border-line bg-surface p-6 sm:p-10">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">{isLogin ? "Welcome back" : "Create your account"}</h1>
        <p className="text-muted">
          {isLogin ? "Log in to continue learning and track your progress." : "Free to join. Enrol in any course and earn a certificate."}
        </p>
      </div>

      <form onSubmit={onSubmit} noValidate className="grid gap-5">
        {error && (
          <p role="alert" className="rounded-xl border border-red-400/40 bg-red-400/10 p-3 text-sm text-red-300">
            {error}
          </p>
        )}
        {!isLogin && (
          <div className="grid gap-2">
            <label htmlFor={`${id}-name`} className="text-sm font-semibold">Full name</label>
            <input id={`${id}-name`} name="name" autoComplete="name" className={field} required />
          </div>
        )}
        <div className="grid gap-2">
          <label htmlFor={`${id}-email`} className="text-sm font-semibold">Email</label>
          <input id={`${id}-email`} name="email" type="email" autoComplete="email" inputMode="email" className={field} required />
        </div>
        <div className="grid gap-2">
          <label htmlFor={`${id}-pw`} className="text-sm font-semibold">Password</label>
          <input
            id={`${id}-pw`}
            name="password"
            type="password"
            autoComplete={isLogin ? "current-password" : "new-password"}
            className={field}
            required
            minLength={isLogin ? undefined : 8}
            aria-describedby={isLogin ? undefined : `${id}-hint`}
          />
          {!isLogin && <p id={`${id}-hint`} className="text-xs text-muted">At least 8 characters.</p>}
        </div>
        <button type="submit" disabled={pending} className="inline-flex items-center justify-center gap-2 rounded-full bg-accent px-6 py-3 font-semibold text-accent-ink disabled:opacity-70">
          {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
          {isLogin ? "Log in" : "Create account"}
        </button>
      </form>

      <p className="text-sm text-muted">
        {isLogin ? "New here? " : "Already have an account? "}
        <Link href={isLogin ? `/register${next !== "/dashboard" ? `?next=${encodeURIComponent(next)}` : ""}` : "/login"} className="font-semibold text-accent underline-offset-4 hover:underline">
          {isLogin ? "Create an account" : "Log in"}
        </Link>
      </p>
    </div>
  );
}

/** Only allow same-site relative redirects. */
function safeNext(value: string | null) {
  return value && value.startsWith("/") && !value.startsWith("//") ? value : "/dashboard";
}
