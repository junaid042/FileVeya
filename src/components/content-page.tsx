import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

export function ContentPage({ title, description, icon, back, children }: {
  title: string;
  description: string;
  icon?: ReactNode;
  back?: { href: string; label: string };
  children: ReactNode;
}) {
  return (
    <main id="main" className="content-page shell">
      {back && <Link className="back-link content-back" href={back.href}><ArrowLeft size={16} aria-hidden="true" /> {back.label}</Link>}
      <header className="content-heading">
        {icon && <span className="content-heading-icon" aria-hidden="true">{icon}</span>}
        <h1>{title}</h1>
        <p>{description}</p>
      </header>
      {children}
    </main>
  );
}
