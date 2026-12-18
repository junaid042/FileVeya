"use client";

import type { ComponentType } from "react";
import type { ToolId } from "./catalog";
import { ImageSettings } from "./image/options";
import { ConvertSettings } from "./image/convert-settings";
import { MetadataSettings } from "./image/metadata-settings";
import { CropSettings } from "./image/crop-settings";
import { ImagesToPdfSettings } from "./images-to-pdf/settings";
import { ExtractSettings, SplitSettings } from "./pdf/page-settings";
import { ReorderSettings } from "./pdf/reorder-settings";
import { createPdfPageWorker } from "./pdf/create-worker";
import type { ToolSettingsProps } from "./processing";

type Workspace = {
  input: "pdf" | "image";
  multiple?: boolean;
  minFiles?: number;
  orderLabel?: string;
  Settings?: ComponentType<ToolSettingsProps>;
  createWorker: () => Worker;
};

function createImageWorker() {
  return new Worker(new URL("./image/worker.ts", import.meta.url));
}

function CompressionSettings(props: ToolSettingsProps) {
  return <ImageSettings {...props} compress />;
}

function ResizeSettings(props: ToolSettingsProps) {
  return <ImageSettings {...props} compress={false} />;
}

export const workspaces: Record<ToolId, Workspace> = {
  "merge-pdf": {
    input: "pdf",
    multiple: true,
    minFiles: 2,
    orderLabel: "Merge order",
    createWorker: () => new Worker(new URL("./merge-pdf/worker.ts", import.meta.url)),
  },
  "extract-pdf": { input: "pdf", Settings: ExtractSettings, createWorker: createPdfPageWorker },
  "split-pdf": { input: "pdf", Settings: SplitSettings, createWorker: createPdfPageWorker },
  "reorder-pdf": { input: "pdf", Settings: ReorderSettings, createWorker: createPdfPageWorker },
  "images-to-pdf": {
    input: "image",
    multiple: true,
    orderLabel: "Image order",
    Settings: ImagesToPdfSettings,
    createWorker: () => new Worker(new URL("./images-to-pdf/worker.ts", import.meta.url)),
  },
  "compress-image": { input: "image", Settings: CompressionSettings, createWorker: createImageWorker },
  "resize-image": { input: "image", Settings: ResizeSettings, createWorker: createImageWorker },
  "convert-image": { input: "image", Settings: ConvertSettings, createWorker: createImageWorker },
  "crop-rotate-image": { input: "image", Settings: CropSettings, createWorker: createImageWorker },
  "remove-image-metadata": { input: "image", Settings: MetadataSettings, createWorker: createImageWorker },
};
