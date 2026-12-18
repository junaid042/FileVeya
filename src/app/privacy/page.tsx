import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { ContentPage } from "@/components/content-page";

const title = "Privacy";
const description = "See how FileVeya processes PDFs and images locally, what your browser stores, and what happens when you download a file.";

export const metadata: Metadata = { title, description };

export default function PrivacyPage() {
  return (
    <ContentPage title={title} description="Your PDFs and images stay on your device while FileVeya processes them." icon={<ShieldCheck />}>
      <div className="content-prose">
        <section aria-labelledby="privacy-files">
          <h2 id="privacy-files">Files and downloads</h2>
          <p>When you choose or drop a file, FileVeya reads it in your browser and runs the selected tool on your device. The app does not upload your files, previews, or results to a processing service.</p>
          <p>The workspace holds files in browser memory and uses temporary preview and download links. When you select Download, your browser saves a copy to the location you choose or its default download folder. Your downloaded copies stay there until you move or delete them.</p>
        </section>
        <section aria-labelledby="privacy-preferences">
          <h2 id="privacy-preferences">Browser preferences</h2>
          <p>FileVeya saves your light or dark theme preference in your browser’s local storage. You can reset that preference by clearing this site’s browser data. The app does not save your working files there.</p>
        </section>
        <section aria-labelledby="privacy-site">
          <h2 id="privacy-site">Site requests</h2>
          <p>Your browser requests pages, fonts, and processing code from the site host. The host may handle ordinary connection information, such as your IP address and the page you requested, to serve the site.</p>
          <p>FileVeya’s app code contains no account system, ad scripts, or analytics. If you follow an external link, the destination site applies its own privacy practices.</p>
        </section>
        <p className="content-related">See <Link href="/about/">About FileVeya</Link> for the source code and project details.</p>
      </div>
    </ContentPage>
  );
}
