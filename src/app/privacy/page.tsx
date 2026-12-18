import type { Metadata } from "next";
import Link from "next/link";
import { Files, Globe2, ShieldCheck, SlidersHorizontal } from "lucide-react";
import { ContentIndex } from "@/components/content-index";
import { ContentPage } from "@/components/content-page";

const title = "Privacy";
const description = "See how FileVeya processes PDFs and images locally, what your browser stores, and what happens when you download a file.";

export const metadata: Metadata = { title, description };

const topics = [
  { id: "privacy-files", title: "Files and downloads" },
  { id: "privacy-preferences", title: "Browser preferences" },
  { id: "privacy-site", title: "Site requests" },
];

function PrivacySummary() {
  return (
    <div className="privacy-summary">
      <div><ShieldCheck size={21} aria-hidden="true" /><b>On your device</b></div>
      <dl>
        <div><dt>File processing</dt><dd>In your browser</dd></div>
        <div><dt>Working files</dt><dd>Browser memory</dd></div>
        <div><dt>Theme choice</dt><dd>Local storage</dd></div>
      </dl>
    </div>
  );
}

export default function PrivacyPage() {
  return (
    <ContentPage title={title} description="Your PDFs and images stay on your device while FileVeya processes them." visual={<PrivacySummary />}>
      <div className="content-layout privacy-content">
        <aside className="content-aside"><ContentIndex entries={topics} /></aside>
        <div className="content-stack">
          <section className="content-panel content-prose" aria-labelledby="privacy-files">
            <div className="content-section-heading">
              <span><Files aria-hidden="true" /></span><h2 id="privacy-files">{topics[0].title}</h2>
            </div>
            <p>When you choose or drop a file, FileVeya reads it in your browser and runs the selected tool on your device. Files, previews, and results stay in the browser during processing.</p>
            <p>The workspace holds files in browser memory and uses temporary preview and download links. When you select Download, your browser saves a copy to the location you choose or its default download folder.</p>
          </section>
          <section className="content-panel content-prose" aria-labelledby="privacy-preferences">
            <div className="content-section-heading">
              <span><SlidersHorizontal aria-hidden="true" /></span><h2 id="privacy-preferences">{topics[1].title}</h2>
            </div>
            <p>FileVeya saves your light or dark theme preference in your browser’s local storage. You can reset that preference by clearing this site’s browser data.</p>
          </section>
          <section className="content-panel content-prose" aria-labelledby="privacy-site">
            <div className="content-section-heading">
              <span><Globe2 aria-hidden="true" /></span><h2 id="privacy-site">{topics[2].title}</h2>
            </div>
            <p>Your browser requests pages, fonts, and processing code from the site host. The host may handle ordinary connection information, such as your IP address and the page you requested, to serve the site.</p>
            <p>FileVeya’s app code contains no account system, ad scripts, or analytics. If you follow an external link, the destination site applies its own privacy practices.</p>
          </section>
          <Link className="content-text-link" href="/about/">About FileVeya</Link>
        </div>
      </div>
    </ContentPage>
  );
}
