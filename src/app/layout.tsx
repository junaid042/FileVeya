import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { siteName, siteUrl } from "@/lib/seo";
import "./globals.css";
import "./content.css";

const googleVerification = process.env.GOOGLE_SITE_VERIFICATION?.trim();

export const metadata: Metadata = {
  metadataBase: siteUrl,
  applicationName: siteName,
  verification: googleVerification ? { google: googleVerification } : undefined,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" suppressHydrationWarning><body><SiteShell>{children}</SiteShell></body></html>;
}
