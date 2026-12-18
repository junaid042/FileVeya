"use client";

import type { ComponentType } from "react";
import type { ToolId } from "./catalog";
import { ImageSettings } from "./image/options";
import { ExtractSettings } from "./pdf/page-settings";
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
  "extract-pdf": {
    input: "pdf",
    Settings: ExtractSettings,
    createWorker: () => new Worker(new URL("./pdf/worker.ts", import.meta.url)),
  },
  "compress-image": { input: "image", Settings: CompressionSettings, createWorker: createImageWorker },
  "resize-image": { input: "image", Settings: ResizeSettings, createWorker: createImageWorker },
};
