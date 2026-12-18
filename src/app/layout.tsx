import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import "./globals.css";
import "./content.css";

export const metadata: Metadata = {
  title: { default: "FileVeya — Private PDF & Image Tools", template: "%s | FileVeya" },
  description: "Free browser tools to merge, split, extract, and reorder PDFs, convert images to PDF, and compress, resize, convert, crop, or clean image files.",
  applicationName: "FileVeya",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" suppressHydrationWarning><body><SiteShell>{children}</SiteShell></body></html>;
}
