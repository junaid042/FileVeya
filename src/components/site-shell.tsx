"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Moon, Sun } from "lucide-react";
import { ThemeProvider, useTheme } from "next-themes";
import { Button } from "@/components/ui/button";

const navigation = [
  { href: "/tools/", label: "Tools" },
  { href: "/guides/", label: "Guides" },
  { href: "/about/", label: "About" },
  { href: "/privacy/", label: "Privacy" },
] as const;

export function Brand() {
  return (
    <Link href="/" prefetch={false} className="brand" aria-label="FileVeya home">
      <Image className="brand-mark" src="/icon.svg" width={38} height={38} alt="" unoptimized />
      <span className="brand-wordmark">File<span>Veya</span></span>
    </Link>
  );
}

function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <Button variant="outline" size="icon" aria-label="Toggle color theme"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}>
      <Moon className="dark:hidden" aria-hidden="true" />
      <Sun className="hidden dark:block" aria-hidden="true" />
    </Button>
  );
}

function SiteNavigation({ label }: { label: string }) {
  const path = usePathname().replace(/\/$/, "");
  return (
    <nav aria-label={label} className="site-navigation">
      {navigation.map(({ href, label }) => (
        <Link key={href} href={href} prefetch={false} aria-current={href.replace(/\/$/, "") === path ? "page" : undefined}>{label}</Link>
      ))}
    </nav>
  );
}

export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="site-header">
        <div className="shell header-row">
          <Brand />
          <SiteNavigation label="Main navigation" />
          <ThemeToggle />
        </div>
      </header>
      {children}
      <footer className="site-footer">
        <div className="shell footer-row">
          <Brand />
          <div className="footer-description">
            <p>Free and open-source file tools.</p>
            <p>With thanks to <a href="https://addinexpert.com/">AddinExpert</a>.</p>
          </div>
          <SiteNavigation label="Footer navigation" />
        </div>
      </footer>
    </ThemeProvider>
  );
}
