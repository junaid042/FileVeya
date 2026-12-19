"use client";

import { lazy, type ComponentType } from "react";
import type { ToolId } from "./catalog";
import { createImageWorker } from "./image/create-worker";
import { createPdfPageWorker } from "./pdf/create-worker";
import type { ToolSettingsProps } from "./processing";

const CompressionSettings = lazy(() => import("./image/compression-settings").then(({ CompressionSettings }) => ({ default: CompressionSettings })));
const ConvertSettings = lazy(() => import("./image/convert-settings").then(({ ConvertSettings }) => ({ default: ConvertSettings })));
const MetadataSettings = lazy(() => import("./image/metadata-settings").then(({ MetadataSettings }) => ({ default: MetadataSettings })));
const ImagesToPdfSettings = lazy(() => import("./images-to-pdf/settings").then(({ ImagesToPdfSettings }) => ({ default: ImagesToPdfSettings })));
const ExtractSettings = lazy(() => import("./pdf/page-settings").then(({ ExtractSettings }) => ({ default: ExtractSettings })));
const SplitSettings = lazy(() => import("./pdf/page-settings").then(({ SplitSettings }) => ({ default: SplitSettings })));
const ReorderSettings = lazy(() => import("./pdf/reorder-settings").then(({ ReorderSettings }) => ({ default: ReorderSettings })));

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
