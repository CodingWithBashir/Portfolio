import type { Metadata, Viewport } from "next";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/inter";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/600.css";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { PageViewTracker } from "@/components/page-view-tracker";
import { getMe } from "@/lib/server-api";

const SITE_URL = "https://codingwithbashir.is-a.dev";
const DESCRIPTION =
  "Bashir is a full-stack developer and AI engineer in Kigali, Rwanda. Web apps, AI products, free courses and certificates.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Bashir | Full-Stack Developer & AI Engineer",
    template: "%s | Bashir",
  },
  description: DESCRIPTION,
  applicationName: "CodingWithBashir",
  authors: [{ name: "Bashir" }],
  keywords: ["full-stack developer", "AI engineer", "Next.js", "React", "Node.js", "Kigali", "Rwanda"],
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "CodingWithBashir",
    title: "Bashir | Full-Stack Developer & AI Engineer",
    description: DESCRIPTION,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Bashir | Full-Stack Developer & AI Engineer",
    description: DESCRIPTION,
  },
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#07080a" },
    { media: "(prefers-color-scheme: light)", color: "#f5f4ef" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getMe();
  return (
    <html lang="en" suppressHydrationWarning className="h-full">
      <body className="flex min-h-full flex-col bg-bg text-fg antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-accent focus:px-4 focus:py-2 focus:text-accent-ink"
        >
          Skip to content
        </a>
        <ThemeProvider>
          <SiteHeader user={user} />
          <main id="main" className="flex-1">
            {children}
          </main>
          <SiteFooter />
          <PageViewTracker />
        </ThemeProvider>
      </body>
    </html>
  );
}
