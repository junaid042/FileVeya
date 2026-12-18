import { ChevronRight } from "lucide-react";

export function ContentIndex({ entries }: { entries: readonly { id: string; title: string }[] }) {
  return (
    <nav aria-label="On this page" className="content-index">
      <p>On this page</p>
      <ul>
        {entries.map(({ id, title }) => (
          <li key={id}><a href={`#${id}`}>{title}<ChevronRight size={15} aria-hidden="true" /></a></li>
        ))}
      </ul>
    </nav>
  );
}
