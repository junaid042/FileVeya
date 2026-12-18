"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { ToolArtwork } from "@/components/tool-icon";
import { toolHref, toolIds, tools } from "@/tools/catalog";

const filters = ["All tools", "PDF", "Image"] as const;

export function ToolGrid() {
  const [filter, setFilter] = useState<(typeof filters)[number]>("All tools");

  return (
    <section className="tools-section shell" id="tools" aria-labelledby="tools-heading">
      <div className="section-heading">
        <h2 id="tools-heading">Explore tools</h2>
        <div className="filters" role="group" aria-label="Filter tools">
          {filters.map((item) => <button key={item} type="button" aria-pressed={filter === item} onClick={() => setFilter(item)}>{item}</button>)}
        </div>
      </div>
      <div className="tool-grid">
        {toolIds.filter((id) => filter === "All tools" || tools[id].category === filter).map((id) => (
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
    </section>
  );
}
