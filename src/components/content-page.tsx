import type { ReactNode } from "react";
import { Breadcrumbs, type Breadcrumb } from "@/components/breadcrumbs";

export function ContentPage({ title, description, breadcrumbs, visual, actions, children }: {
  title: string;
  description: string;
  breadcrumbs: readonly Breadcrumb[];
  visual?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <main id="main" className="content-page shell">
      <Breadcrumbs trail={breadcrumbs} />
      <header className={`content-heading${visual ? " content-heading-split" : ""}`}>
        <div className="content-heading-copy">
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
