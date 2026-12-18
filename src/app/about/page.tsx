import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CodeXml, Layers2 } from "lucide-react";
import { ContentPage } from "@/components/content-page";
import { Button } from "@/components/ui/button";

const title = "About FileVeya";
const description = "Learn why FileVeya runs PDF and image tools in your browser and how to inspect, run, or contribute to the MIT-licensed project.";
const source = "https://github.com/junaid042/FileVeya";

export const metadata: Metadata = { title: "About", description };

export default function AboutPage() {
  return (
    <ContentPage title={title} description="Free, open-source PDF and image tools for everyday file work." icon={<Layers2 />}>
      <div className="content-prose">
        <section aria-labelledby="about-workflows">
          <h2 id="about-workflows">What you can do</h2>
          <p>Use FileVeya to combine receipts into one PDF, extract the pages you need from a longer document, or resize photos to meet a form’s upload limit. The tools are free to use without an account.</p>
          <p>The <Link href="/guides/">PDF and image guides</Link> walk through practical examples.</p>
        </section>
        <section aria-labelledby="about-processing">
          <h2 id="about-processing">How processing works</h2>
          <p>The site serves the app’s pages and code. When you choose a file, a browser worker runs the conversion or edit on your device so the page can stay responsive. Browser support and available device memory determine how large a job you can run.</p>
          <p>The <Link href="/privacy/">Privacy page</Link> explains where files, downloads, and preferences live.</p>
        </section>
        <section aria-labelledby="about-source">
          <h2 id="about-source">Open source under the MIT license</h2>
          <p>The public GitHub repository contains the code, tests, and instructions for running FileVeya locally. You can review how a tool works, report a problem, or propose a change.</p>
          <div className="content-actions">
            <Button asChild><Link href="/#tools">Explore tools <ArrowRight aria-hidden="true" /></Link></Button>
            <Button asChild variant="outline"><a href={source}><CodeXml aria-hidden="true" /> View source on GitHub</a></Button>
          </div>
        </section>
      </div>
    </ContentPage>
  );
}
