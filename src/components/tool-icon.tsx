import { ArrowDownToLine, ArrowDownUp, Combine, Crop, FileImage, FileOutput, Image, Layers2, ListOrdered, Maximize2, Minimize2, Repeat2, Scan, Scissors, ShieldCheck } from "lucide-react";
import { tools, type ToolId } from "@/tools/catalog";

const icons = {
  "merge-pdf": Combine,
  "split-pdf": Scissors,
  "extract-pdf": FileOutput,
  "reorder-pdf": ListOrdered,
  "images-to-pdf": FileImage,
  "compress-image": Minimize2,
  "resize-image": Scan,
  "convert-image": Repeat2,
  "crop-rotate-image": Crop,
  "remove-image-metadata": ShieldCheck,
};

export function ToolIcon({ id }: { id: ToolId }) {
  const Icon = icons[id];
  return <span className={`tool-icon ${tools[id].tone}`}><Icon size={22} aria-hidden="true" /></span>;
}

const artworkActions = {
  "merge-pdf": Layers2,
  "split-pdf": Scissors,
  "extract-pdf": ArrowDownToLine,
  "reorder-pdf": ArrowDownUp,
  "images-to-pdf": Image,
  "compress-image": Minimize2,
  "resize-image": Maximize2,
  "convert-image": Repeat2,
  "crop-rotate-image": Crop,
  "remove-image-metadata": ShieldCheck,
};

export function ToolArtwork({ id }: { id: ToolId }) {
  const { tone, category } = tools[id];
  const Action = artworkActions[id];
  return (
    <span className={`tool-artwork ${tone}`} aria-hidden="true">
      <svg className="tool-artwork-sheet" viewBox="0 0 78 78" fill="none" focusable="false">
        <rect x="12" y="15" width="47" height="51" rx="10" className="artwork-back" transform="rotate(-15 35.5 40.5)" />
        {category === "PDF" ? (
          <>
            <path d="M27 8h22l14 14v33a7 7 0 0 1-7 7H27a7 7 0 0 1-7-7V15a7 7 0 0 1 7-7Z" className="artwork-front" />
            <path d="M49 8v10a4 4 0 0 0 4 4h10" className="artwork-fold" />
            <path d="M30 28h14M30 35h19M30 42h12" className="artwork-detail" />
          </>
        ) : (
          <>
            <rect x="17" y="13" width="49" height="45" rx="10" className="artwork-front" />
            <circle cx="31" cy="27" r="4" className="artwork-fill" />
            <path d="m21 47 12-12 7 7 10-11 12 12" className="artwork-detail" />
          </>
        )}
      </svg>
      <span className="tool-artwork-badge"><Action size={21} strokeWidth={1.9} /></span>
    </span>
  );
}
