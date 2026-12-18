import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CodeXml, Download, FilePlus2, Files, Settings2, ShieldCheck } from "lucide-react";
import { ContentPage } from "@/components/content-page";
import { Button } from "@/components/ui/button";

const title = "About FileVeya";
const description = "Learn why FileVeya runs PDF and image tools in your browser and how to inspect, run, or contribute to the MIT-licensed project.";
const source = "https://github.com/junaid042/FileVeya";

export const metadata: Metadata = { title: "About", description };

function FileWorkflow() {
  return (
    <figure className="about-flow">
      <figcaption><ShieldCheck size={18} aria-hidden="true" /> On-device workflow</figcaption>
      <ol role="list">
        <li><span><FilePlus2 aria-hidden="true" /></span><strong>Choose a file</strong><small>PDF or image</small></li>
        <li><span><Settings2 aria-hidden="true" /></span><strong>Process it</strong><small>In your browser</small></li>
        <li><span><Download aria-hidden="true" /></span><strong>Save the result</strong><small>To your device</small></li>
      </ol>
    </figure>
  );
}

export default function AboutPage() {
  return (
    <ContentPage title={title} description="Free, open-source PDF and image tools for everyday file work."
      visual={<FileWorkflow />}
      actions={<Button asChild><Link href="/#tools">Explore tools <ArrowRight aria-hidden="true" /></Link></Button>}>
      <div className="about-panels">
        <section className="content-panel content-prose" aria-labelledby="about-workflows">
          <div className="content-section-heading">
            <span><Files aria-hidden="true" /></span><h2 id="about-workflows">What you can do</h2>
          </div>
          <p>Use FileVeya to combine receipts into one PDF, extract the pages you need from a longer document, or resize photos to meet a form’s upload limit. The tools are free to use without an account.</p>
          <Link className="content-text-link" href="/guides/">PDF and image guides <ArrowRight size={15} aria-hidden="true" /></Link>
        </section>
        <section className="content-panel content-prose" aria-labelledby="about-processing">
          <div className="content-section-heading">
            <span><ShieldCheck aria-hidden="true" /></span><h2 id="about-processing">How processing works</h2>
          </div>
          <p>A browser worker runs the conversion or edit on your device so the page can stay responsive. Browser support and available memory determine how large a job you can run.</p>
          <Link className="content-text-link" href="/privacy/">Privacy page <ArrowRight size={15} aria-hidden="true" /></Link>
        </section>
        <section className="content-panel content-prose about-source" aria-labelledby="about-source">
          <div>
            <h2 id="about-source">Open source under the MIT license</h2>
            <p>View the code, tests, and local setup instructions. You can report a problem or propose an improvement in the public repository.</p>
          </div>
          <Button asChild variant="outline"><a href={source}><CodeXml aria-hidden="true" /> View source on GitHub</a></Button>
        </section>
      </div>
    </ContentPage>
  );
}
