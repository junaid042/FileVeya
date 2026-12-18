"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { ToolArtwork } from "@/components/tool-icon";
import { toolHref, toolIds, tools, type ToolId } from "@/tools/catalog";

const filters = ["All tools", "PDF", "Image"] as const;
type Filter = (typeof filters)[number];
type ToolRow = { ids: ToolId[]; featured?: boolean };

const featuredTools: Record<Filter, readonly ToolId[]> = {
  "All tools": ["resize-image", "crop-rotate-image", "images-to-pdf"],
  PDF: ["merge-pdf"],
  Image: ["resize-image"],
};

function getRows(filter: Filter): ToolRow[] {
  const featured = featuredTools[filter];
  const regular = toolIds.filter((id) =>
    (filter === "All tools" || tools[id].category === filter) && !featured.includes(id));
  const rows: ToolRow[] = [];

  for (const id of featured) {
    const pair = regular.splice(0, 2);
    if (pair.length) rows.push({ ids: pair });
    rows.push({ ids: [id], featured: true });
  }
  for (let index = 0; index < regular.length; index += 2) {
    rows.push({ ids: regular.slice(index, index + 2) });
  }
  return rows;
}

export function ToolGrid() {
  const [filter, setFilter] = useState<Filter>("All tools");

  return (
    <section className="tools-section shell" id="tools" aria-labelledby="tools-heading">
      <div className="section-heading">
        <h2 id="tools-heading">Explore tools</h2>
        <div className="filters" role="group" aria-label="Filter tools">
          {filters.map((item) => <button key={item} type="button" aria-pressed={filter === item} onClick={() => setFilter(item)}>{item}</button>)}
        </div>
      </div>
      <div className="tool-grid">
        {getRows(filter).map(({ ids, featured }) => (
          <div className={`tool-row${ids.length === 1 ? " tool-row-single" : ""}${featured ? " tool-row-featured" : ""}`} key={ids[0]}>
            {ids.map((id) => (
              <a href={toolHref(id)} className={`tool-card ${tools[id].tone}`} key={id}>
                <div className="tool-card-copy">
                  <h3>{tools[id].name}</h3>
                  <p>{tools[id].description}</p>
                </div>
                <ToolArtwork id={id} />
                <span className="tool-card-arrow" aria-hidden="true"><ArrowRight size={17} /></span>
              </a>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
