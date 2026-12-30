"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LogOut, Menu, X } from "lucide-react";
import { ThemeToggle } from "./theme-toggle";
import { call } from "@/lib/client-api";

type User = { id: string; name: string; email: string; role: "user" | "admin" } | null;

const NAV = [
  { href: "/projects", label: "Work" },
  { href: "/#services", label: "Services" },
  { href: "/courses", label: "Courses" },
  { href: "/certificates", label: "Certificates" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader({ user }: { user: User }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  async function logout() {
    await call("/api/auth/logout", { method: "POST" });
    setOpen(false);
    router.push("/");
    router.refresh();
  }

  const accountLinks = user
    ? [
        { href: "/dashboard", label: "Dashboard" },
        ...(user.role === "admin" ? [{ href: "/admin", label: "Admin" }] : []),
      ]
    : [{ href: "/login", label: "Log in" }];

  const isActive = (href: string) => !href.includes("#") && (pathname === href || pathname.startsWith(href + "/"));

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-bg/95 supports-[backdrop-filter]:bg-bg/80 supports-[backdrop-filter]:backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2 font-display text-lg font-semibold tracking-tight">
          <span aria-hidden className="flex size-8 items-center justify-center rounded-lg bg-accent font-mono text-sm font-bold text-accent-ink">
            B
          </span>
          <span>
            Coding<span className="text-accent">With</span>Bashir
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={`rounded-full px-3 py-2 text-sm transition-colors hover:text-fg ${isActive(item.href) ? "bg-surface-2 text-fg" : "text-muted"}`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-1 lg:flex">
            {accountLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                aria-current={isActive(l.href) ? "page" : undefined}
                className={`rounded-full px-3 py-2 text-sm transition-colors hover:text-fg ${isActive(l.href) ? "bg-surface-2 text-fg" : "text-muted"}`}
              >
                {l.label}
              </Link>
            ))}
            {user && (
              <button type="button" onClick={logout} className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm text-muted hover:text-fg">
                <LogOut className="size-3.5" aria-hidden /> Log out
              </button>
            )}
          </div>
          <Link href="/contact" className="hidden rounded-full bg-accent px-4 py-2 text-sm font-semibold text-accent-ink transition-transform hover:-translate-y-0.5 md:inline-flex">
            Hire me
          </Link>
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            className="inline-flex size-10 items-center justify-center rounded-full border border-line lg:hidden"
          >
            {open ? <X className="size-4" aria-hidden /> : <Menu className="size-4" aria-hidden />}
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-line bg-bg lg:hidden">
          <ul className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4">
            {[...NAV, ...accountLinks].map((item) => (
              <li key={item.href}>
                <Link href={item.href} onClick={() => setOpen(false)} className="block rounded-xl px-3 py-3 text-base text-fg hover:bg-surface-2">
                  {item.label}
                </Link>
              </li>
            ))}
            {user && (
              <li>
                <button type="button" onClick={logout} className="block w-full rounded-xl px-3 py-3 text-left text-base text-fg hover:bg-surface-2">
                  Log out
                </button>
              </li>
            )}
            <li className="pt-2">
              <Link href="/contact" onClick={() => setOpen(false)} className="block rounded-full bg-accent px-4 py-3 text-center font-semibold text-accent-ink">
                Hire me
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
