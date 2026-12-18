import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

export function ContentPage({ title, description, icon, back, visual, actions, children }: {
  title: string;
  description: string;
  icon?: ReactNode;
  back?: { href: string; label: string };
  visual?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <main id="main" className="content-page shell">
      <header className={`content-heading${visual ? " content-heading-split" : ""}`}>
        <div className="content-heading-copy">
          {back && <Link className="back-link content-back" href={back.href}><ArrowLeft size={16} aria-hidden="true" /> {back.label}</Link>}
          {icon && <span className="content-heading-icon" aria-hidden="true">{icon}</span>}
          <h1>{title}</h1>
          <p>{description}</p>
          {actions && <div className="content-actions">{actions}</div>}
        </div>
        {visual}
      </header>
      {children}
    </main>
  );
}
