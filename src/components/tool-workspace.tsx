"use client";

import dynamic from "next/dynamic";
import type { ToolId } from "@/tools/catalog";

const Workbench = dynamic(() => import("@/components/workbench").then((module) => module.Workbench));
const ImageStudio = dynamic(() => import("@/tools/image/image-studio").then((module) => module.ImageStudio));

export function ToolWorkspace({ id }: { id: ToolId }) {
  if (id === "resize-image" || id === "crop-rotate-image") {
    return <ImageStudio key={id} purpose={id === "resize-image" ? "resize" : "crop"} />;
  }
  return <Workbench key={id} id={id} />;
}
