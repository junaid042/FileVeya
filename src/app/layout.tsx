import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "FileVeya — Private PDF & Image Tools", template: "%s | FileVeya" },
  description: "Merge PDFs, compress images, and resize images for free, directly in your browser.",
  applicationName: "FileVeya",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" suppressHydrationWarning><body><SiteShell>{children}</SiteShell></body></html>;
}
