import { ArrowRight, Camera, FileText, Image as ImageIcon, MapPin, ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";
import type { GuideId } from "@/lib/guides";

const artwork = {
  "resize-images": (
    <>
      <div className="guide-image-sample"><span><ImageIcon /></span><small>2400 × 1600</small></div>
      <ArrowRight className="guide-cover-arrow" />
      <div className="guide-image-sample guide-image-sample-small"><span><ImageIcon /></span><small>1200 × 800</small></div>
    </>
  ),
  "organize-pdf-pages": (
    <>
      <span className="guide-sheet guide-sheet-stack"><FileText /><b>PDF</b></span>
      <ArrowRight className="guide-cover-arrow" />
      <span className="guide-sheet"><FileText /><b>PDF</b></span>
    </>
  ),
  "remove-photo-metadata": (
    <>
      <div className="guide-metadata-sample"><span><MapPin /> Location</span><span><Camera /> Camera</span></div>
      <ArrowRight className="guide-cover-arrow" />
      <span className="guide-cover-shield"><ShieldCheck /></span>
    </>
  ),
} satisfies Record<GuideId, ReactNode>;

export function GuideCover({ id }: { id: GuideId }) {
  return <div className={`guide-cover guide-cover-${id}`} aria-hidden="true">{artwork[id]}</div>;
}
