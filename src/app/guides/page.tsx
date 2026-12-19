import { ArrowRight } from "lucide-react";
import { ContentPage } from "@/components/content-page";
import { GuideCover } from "@/components/guide-cover";
import { guideHref, guideIds, guides } from "@/lib/guides";
import { pageMetadata, sitePages } from "@/lib/seo";

const { title, description } = sitePages.guides;
export const metadata = pageMetadata(sitePages.guides);

export default function GuidesPage() {
  return (
    <ContentPage title={title} description={description} breadcrumbs={[{ name: "Guides", path: sitePages.guides.path }]}>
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
