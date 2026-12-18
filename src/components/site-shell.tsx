"use client";

import Link from "next/link";
import { Layers2, Moon, Sun } from "lucide-react";
import { ThemeProvider, useTheme } from "next-themes";
import { Button } from "@/components/ui/button";

export function Brand() {
  return <Link href="/" className="brand"><span><Layers2 size={20} aria-hidden="true" /></span>FileVeya</Link>;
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

export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="site-header">
        <div className="shell header-row">
          <Brand />
          <nav aria-label="Main navigation">
            <Link href="/#tools">Tools</Link>
            <Link href="/#privacy">Privacy</Link>
            <ThemeToggle />
          </nav>
        </div>
      </header>
      {children}
      <footer className="site-footer">
        <div className="shell footer-row">
          <Brand />
          <p>Free and open-source file tools.</p>
          <Link href="/#privacy">Privacy</Link>
        </div>
      </footer>
    </ThemeProvider>
  );
}
