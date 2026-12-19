import { ContentPage } from "@/components/content-page";
import { ToolCard } from "@/components/tool-card";
import { pageMetadata, sitePages } from "@/lib/seo";
import { toolIds, tools } from "@/tools/catalog";

export const metadata = pageMetadata(sitePages.tools);

const categories = [
  {
    name: "PDF",
    id: "pdf-tools",
    description: "Combine documents, save selected pages, rearrange a scan, or assemble a PDF from photos and screenshots.",
  },
  {
    name: "Image",
    id: "image-tools",
    description: "Change dimensions or formats, reduce file size, crop and rotate a photo, or remove source metadata before sharing.",
  },
] as const;

export default function ToolsPage() {
  return (
    <ContentPage title="PDF and Image Tools" description="Choose a free tool to process files in your browser."
      breadcrumbs={[{ name: "Tools", path: sitePages.tools.path }]}>
      {categories.map(({ name, id, description }) => (
        <section className="tool-directory-section content-prose" key={id} aria-labelledby={id}>
          <h2 id={id}>{name} tools</h2>
          <p>{description}</p>
          <div className="tool-grid">
            {toolIds.filter((tool) => tools[tool].category === name).map((tool) => <ToolCard id={tool} key={tool} />)}
          </div>
        </section>
      ))}
    </ContentPage>
  );
}
