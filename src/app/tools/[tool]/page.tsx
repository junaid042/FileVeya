import type { Metadata } from "next";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { notFound } from "next/navigation";
import { isToolId, toolHref, toolIds, tools, type ToolId } from "@/tools/catalog";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { ToolIcon } from "@/components/tool-icon";
import { Workbench } from "@/components/workbench";
import { ImageStudio } from "@/tools/image/image-studio";
import { guideForTool, guideHref, guides } from "@/lib/guides";
import { sitePages, toolMetadata } from "@/lib/seo";
import { toolGuideContent } from "@/tools/guide-content";
import "../../image-studio.css";

type Props = { params: Promise<{ tool: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return toolIds.map((tool) => ({ tool }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { tool } = await params;
  if (!isToolId(tool)) return {};
  return toolMetadata(tool);
}

function ToolGuide({ tool }: { tool: ToolId }) {
  const { title, steps, heading, paragraphs, related } = toolGuideContent[tool];
  const guide = guideForTool(tool);
  return (
    <div className="tool-guide">
      <section aria-labelledby="tool-guide-heading">
        <h2 id="tool-guide-heading">{title}</h2>
        <ol>
          {steps.map((step) => <li key={step}>{step}</li>)}
        </ol>
      </section>
      <section aria-labelledby="tool-example-heading">
        <h2 id="tool-example-heading">{heading}</h2>
        {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
      </section>
      <section aria-labelledby="related-tools-heading">
        <h2 id="related-tools-heading">Related tools and guides</h2>
        <div className="guide-tool-links">
          {related.map((id) => (
            <a key={id} href={toolHref(id)}>{tools[id].name} <ArrowRight size={14} aria-hidden="true" /></a>
          ))}
          {guide && <a href={guideHref(guide)}>{guides[guide].title} <ArrowRight size={14} aria-hidden="true" /></a>}
        </div>
      </section>
    </div>
  );
}

export default async function ToolPage({ params }: Props) {
  const { tool } = await params;
  if (!isToolId(tool)) notFound();
  const breadcrumbs = <Breadcrumbs trail={[{ name: "Tools", path: sitePages.tools.path }, { name: tools[tool].name, path: toolHref(tool) }]} />;

  if (tool === "resize-image" || tool === "crop-rotate-image") {
    return (
      <main id="main" className="studio-page">
        {breadcrumbs}
        <div className="studio-page-heading">
          <ToolIcon id={tool} />
          <div><h1>{tools[tool].name}</h1><p>{tools[tool].description}</p></div>
        </div>
        <ImageStudio purpose={tool === "resize-image" ? "resize" : "crop"} />
        <ToolGuide tool={tool} />
      </main>
    );
  }

  return (
    <main id="main" className="shell tool-page">
      {breadcrumbs}
      <div className="tool-heading">
        <ToolIcon id={tool} />
        <h1>{tools[tool].name}</h1>
        <p>{tools[tool].description}</p>
      </div>
      <Workbench key={tool} id={tool} />
      <p className="workbench-privacy"><ShieldCheck size={17} aria-hidden="true" /> Files are processed on your device.</p>
      <ToolGuide tool={tool} />
    </main>
  );
}
