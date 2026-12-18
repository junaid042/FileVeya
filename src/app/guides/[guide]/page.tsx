import type { Metadata } from "next";
import { ArrowRight, BookOpen } from "lucide-react";
import { notFound } from "next/navigation";
import { ContentPage } from "@/components/content-page";
import { Button } from "@/components/ui/button";
import { guideIds, guides, isGuideId, type Guide } from "@/lib/guides";
import { toolHref, tools } from "@/tools/catalog";

type Props = { params: Promise<{ guide: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return guideIds.map((guide) => ({ guide }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { guide } = await params;
  if (!isGuideId(guide)) return {};
  const { title, description } = guides[guide];
  return { title, description, openGraph: { title, description, type: "article" } };
}

export default async function GuidePage({ params }: Props) {
  const { guide } = await params;
  if (!isGuideId(guide)) notFound();
  const article: Guide = guides[guide];

  return (
    <ContentPage title={article.title} description={article.description} icon={<BookOpen />}
      back={{ href: "/guides/", label: "All guides" }}>
      <article className="content-prose">
        {article.sections.map(({ heading, paragraphs, steps, tools: relatedTools }) => (
          <section key={heading}>
            <h2>{heading}</h2>
            {paragraphs?.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            {steps && <ol>{steps.map((step) => <li key={step}>{step}</li>)}</ol>}
            {relatedTools && (
              <div className="guide-tool-links">
                {relatedTools.map((id) => <a key={id} href={toolHref(id)}>{tools[id].name} <ArrowRight size={14} aria-hidden="true" /></a>)}
              </div>
            )}
          </section>
        ))}
        <div className="content-actions">
          <Button asChild><a href={toolHref(article.tool)}>Open {tools[article.tool].name} <ArrowRight aria-hidden="true" /></a></Button>
        </div>
      </article>
    </ContentPage>
  );
}
