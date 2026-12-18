import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { ContentPage } from "@/components/content-page";
import { GuideCover } from "@/components/guide-cover";
import { guideHref, guideIds, guides } from "@/lib/guides";

const title = "PDF and Image Guides";
const description = "Step-by-step FileVeya guides for resizing images, organizing PDF pages, and removing photo metadata before sharing.";

export const metadata: Metadata = { title, description };

export default function GuidesPage() {
  return (
    <ContentPage title={title} description={description}>
      <ul className="guide-list" role="list">
        {guideIds.map((id) => {
          const guide = guides[id];
          return (
            <li key={id}>
              <a className="guide-link" href={guideHref(id)}>
                <GuideCover id={id} />
                <div className="guide-link-copy">
                  <h2>{guide.title}</h2>
                  <p>{guide.description}</p>
                </div>
                <span className="guide-link-action">Read guide <ArrowRight size={17} aria-hidden="true" /></span>
              </a>
            </li>
          );
        })}
      </ul>
    </ContentPage>
  );
}
