import { ArrowDown, ArrowRight, Braces, FileText, Image as ImageIcon, LockKeyhole, ShieldCheck, Zap } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ToolGrid } from "@/components/tool-grid";
import { JsonLd } from "@/components/json-ld";
import { absoluteUrl, pageMetadata, siteName, sitePages } from "@/lib/seo";

export const metadata = pageMetadata(sitePages.home);

export default function Home() {
  return (
    <main id="main">
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "WebSite",
        name: siteName,
        url: absoluteUrl("/"),
        inLanguage: "en",
      }} />
      <section className="hero">
        <div className="shell hero-layout">
          <div className="hero-copy">
            <div className="eyebrow"><ShieldCheck size={15} aria-hidden="true" /> Private by design</div>
            <h1>PDF and image tools. <br /><em>Private files.</em></h1>
            <p>Work with PDFs and images right in your browser. Your files stay on your device.</p>
            <Button asChild size="lg"><a href="#tools">Explore tools <ArrowDown aria-hidden="true" /></a></Button>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
            <span className="art-spark spark-one">✦</span><span className="art-spark spark-two">✧</span>
            <div className="art-file art-pdf"><span><FileText /></span><b>PDF</b><i /><i /></div>
            <div className="art-file art-image"><span><ImageIcon /></span><b>IMAGE</b><i /><i /></div>
            <div className="art-lock"><LockKeyhole size={24} /></div>
          </div>
        </div>
      </section>
      <ToolGrid />
      <section className="privacy-section" id="privacy" aria-labelledby="privacy-heading">
        <div className="shell privacy-layout">
          <div>
            <h2 id="privacy-heading">Your files stay yours.</h2>
            <p>FileVeya processes files on your device.</p>
            <Link className="privacy-details-link" href="/privacy/">Read the privacy details <ArrowRight size={15} aria-hidden="true" /></Link>
          </div>
          <div className="privacy-points">
            <span><ShieldCheck aria-hidden="true" /> No uploads</span>
            <span><Zap aria-hidden="true" /> No accounts</span>
            <span><Braces aria-hidden="true" /> Open source</span>
          </div>
        </div>
      </section>
    </main>
  );
}
