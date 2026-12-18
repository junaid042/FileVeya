import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { notFound } from "next/navigation";
import { isToolId, toolIds, tools, type ToolId } from "@/tools/catalog";
import { ToolIcon } from "@/components/tool-icon";
import { Workbench } from "@/components/workbench";
import { ImageStudio } from "@/tools/image/image-studio";
import { guideForTool, guideHref, guides } from "@/lib/guides";
import "../../image-studio.css";

type Props = { params: Promise<{ tool: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return toolIds.map((tool) => ({ tool }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { tool } = await params;
  if (!isToolId(tool)) return {};
  return { title: tools[tool].name, description: tools[tool].description };
}

function ToolGuide({ tool }: { tool: ToolId }) {
  const { title, steps } = tools[tool].guide;
  const related = guideForTool(tool);
  return (
    <section className="tool-guide" aria-labelledby="tool-guide-heading">
      <h2 id="tool-guide-heading">{title}</h2>
      <ol>
        {steps.map((step) => <li key={step}>{step}</li>)}
      </ol>
      {related && <a className="tool-guide-related" href={guideHref(related)}>{guides[related].title}</a>}
    </section>
  );
}

export default async function ToolPage({ params }: Props) {
  const { tool } = await params;
  if (!isToolId(tool)) notFound();

  if (tool === "resize-image" || tool === "crop-rotate-image") {
    return (
      <main id="main" className="studio-page">
        <Link className="back-link" href="/#tools"><ArrowLeft size={16} aria-hidden="true" /> All tools</Link>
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
      <Link className="back-link" href="/#tools"><ArrowLeft size={16} aria-hidden="true" /> All tools</Link>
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
