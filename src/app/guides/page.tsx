import type { Metadata } from "next";
import { ArrowRight, BookOpen } from "lucide-react";
import { ContentPage } from "@/components/content-page";
import { ToolArtwork } from "@/components/tool-icon";
import { guideHref, guideIds, guides } from "@/lib/guides";

const title = "PDF and Image Guides";
const description = "Step-by-step FileVeya guides for resizing images, organizing PDF pages, and removing photo metadata before sharing.";

export const metadata: Metadata = { title, description };

export default function GuidesPage() {
  return (
    <ContentPage title={title} description={description} icon={<BookOpen />}>
      <ul className="guide-list" role="list">
        {guideIds.map((id) => {
          const guide = guides[id];
          return (
            <li key={id}>
              <a className="guide-link" href={guideHref(id)}>
                <ToolArtwork id={guide.tool} />
                <div>
                  <h2>{guide.title}</h2>
                  <p>{guide.description}</p>
                </div>
                <ArrowRight className="guide-link-arrow" size={18} aria-hidden="true" />
              </a>
            </li>
          );
        })}
      </ul>
    </ContentPage>
  );
}
