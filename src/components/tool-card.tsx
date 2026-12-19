import { ArrowRight } from "lucide-react";
import { ToolArtwork } from "@/components/tool-icon";
import { toolHref, tools, type ToolId } from "@/tools/catalog";

export function ToolCard({ id }: { id: ToolId }) {
  const { name, description, tone } = tools[id];
  return (
    <a href={toolHref(id)} className={`tool-card ${tone}`}>
      <div className="tool-card-visual" aria-hidden="true">
        <ToolArtwork id={id} />
        <span className="tool-card-arrow"><ArrowRight size={17} /></span>
      </div>
      <div className="tool-card-copy">
        <h3>{name}</h3>
        <p>{description}</p>
      </div>
    </a>
  );
}
