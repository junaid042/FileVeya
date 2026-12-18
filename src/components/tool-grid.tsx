"use client";

import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { ToolIcon } from "@/components/tool-icon";
import { toolHref, toolIds, tools } from "@/tools/catalog";

const filters = ["All tools", "PDF", "Image"] as const;

export function ToolGrid() {
  const [filter, setFilter] = useState<(typeof filters)[number]>("All tools");

  return (
    <section className="tools-section shell" id="tools" aria-labelledby="tools-heading">
      <div className="section-heading">
        <div><h2 id="tools-heading">Explore tools</h2><p>Choose a tool to get started.</p></div>
        <div className="filters" role="group" aria-label="Filter tools">
          {filters.map((item) => <button key={item} type="button" aria-pressed={filter === item} onClick={() => setFilter(item)}>{item}</button>)}
        </div>
      </div>
      <div className="tool-grid">
        {toolIds.filter((id) => filter === "All tools" || tools[id].category === filter).map((id) => (
          <Link href={toolHref(id)} className="tool-card" key={id}>
            <div className="card-top"><ToolIcon id={id} /><ArrowUpRight size={18} aria-hidden="true" /></div>
            <h3>{tools[id].name}</h3>
            <p>{tools[id].description}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
