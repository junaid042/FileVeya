"use client";

import type { ComponentType } from "react";
import type { ToolId } from "./catalog";
import { CompressionSettings } from "./image/compression-settings";
import { ConvertSettings } from "./image/convert-settings";
import { MetadataSettings } from "./image/metadata-settings";
import { createImageWorker } from "./image/create-worker";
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

export type WorkbenchToolId = Exclude<ToolId, "resize-image" | "crop-rotate-image">;

export const workspaces: Record<WorkbenchToolId, Workspace> = {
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
  "convert-image": { input: "image", Settings: ConvertSettings, createWorker: createImageWorker },
  "remove-image-metadata": { input: "image", Settings: MetadataSettings, createWorker: createImageWorker },
};
