import { Combine, Crop, FileImage, FileOutput, ListOrdered, Minimize2, Repeat2, Scan, Scissors, ShieldCheck } from "lucide-react";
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
