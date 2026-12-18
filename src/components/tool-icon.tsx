import { Combine, FileOutput, ListOrdered, Minimize2, Scan, Scissors } from "lucide-react";
import { tools, type ToolId } from "@/tools/catalog";

const icons = { "merge-pdf": Combine, "split-pdf": Scissors, "extract-pdf": FileOutput, "reorder-pdf": ListOrdered, "compress-image": Minimize2, "resize-image": Scan };

export function ToolIcon({ id }: { id: ToolId }) {
  const Icon = icons[id];
  return <span className={`tool-icon ${tools[id].tone}`}><Icon size={22} aria-hidden="true" /></span>;
}
