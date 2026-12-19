import { ChevronRight } from "lucide-react";
import { JsonLd } from "@/components/json-ld";
import { absoluteUrl } from "@/lib/seo";

export type Breadcrumb = { name: string; path: string };

export function Breadcrumbs({ trail }: { trail: readonly Breadcrumb[] }) {
  const items = [{ name: "Home", path: "/" }, ...trail];
  return (
    <nav className="breadcrumbs" aria-label="Breadcrumb">
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: items.map(({ name, path }, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name,
          item: absoluteUrl(path),
        })),
      }} />
      <ol role="list">
        {items.map(({ path, name }, index) => (
          <li key={path}>
            {index > 0 && <ChevronRight size={13} aria-hidden="true" />}
            {index === items.length - 1 ? <span aria-current="page">{name}</span> : <a href={path}>{name}</a>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
