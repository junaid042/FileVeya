import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { notFound } from "next/navigation";
import { ContentIndex } from "@/components/content-index";
import { ContentPage } from "@/components/content-page";
import { GuideCover } from "@/components/guide-cover";
import { Button } from "@/components/ui/button";
import { guideHref, guideIds, guides, isGuideId, type Guide } from "@/lib/guides";
import { guideMetadata, sitePages } from "@/lib/seo";
import { toolHref, tools } from "@/tools/catalog";

type Props = { params: Promise<{ guide: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return guideIds.map((guide) => ({ guide }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { guide } = await params;
  if (!isGuideId(guide)) return {};
  return guideMetadata(guide);
}

export default async function GuidePage({ params }: Props) {
  const { guide } = await params;
  if (!isGuideId(guide)) notFound();
  const article: Guide = guides[guide];

  return (
    <ContentPage title={article.title} description={article.description}
      breadcrumbs={[{ name: "Guides", path: sitePages.guides.path }, { name: article.title, path: guideHref(guide) }]}
      visual={<GuideCover id={guide} />}
      actions={<Button asChild><a href={toolHref(article.tool)}>Open {tools[article.tool].name} <ArrowRight aria-hidden="true" /></a></Button>}>
      <div className="content-layout guide-reading-layout">
        <aside className="content-aside"><ContentIndex entries={article.sections.map(({ id, heading }) => ({ id, title: heading }))} /></aside>
        <article className="content-panel content-prose guide-reading">
          {article.sections.map(({ id, heading, paragraphs, steps, tools: relatedTools }) => (
            <section key={id} aria-labelledby={id}>
              <h2 id={id}>{heading}</h2>
              {paragraphs?.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              {steps && <ol>{steps.map((step) => <li key={step}>{step}</li>)}</ol>}
              {relatedTools && (
                <div className="guide-tool-links">
                  {relatedTools.map((tool) => <a key={tool} href={toolHref(tool)}>{tools[tool].name} <ArrowRight size={14} aria-hidden="true" /></a>)}
                </div>
              )}
            </section>
          ))}
        </article>
      </div>
    </ContentPage>
  );
}
