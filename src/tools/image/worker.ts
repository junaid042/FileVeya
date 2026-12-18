import { processImage } from "./process";
import type { ImageOptions, StudioImageOptions, ToolRequest } from "../processing";
import { runJob } from "../worker-job";

self.onmessage = ({ data }: MessageEvent<ToolRequest<ImageOptions> | ToolRequest<StudioImageOptions[]>>) =>
  void runJob(async (progress) => {
    if (Array.isArray(data.options)) {
      const { processImageBatch } = await import("./batch");
      return processImageBatch({ files: data.files, options: data.options }, progress);
    }
    return processImage(data.files[0], data.options, progress);
  });
