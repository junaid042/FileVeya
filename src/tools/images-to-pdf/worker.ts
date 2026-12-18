import type { ImagesToPdfOptions, ToolRequest } from "../processing";
import { runJob } from "../worker-job";
import { imagesToPdf } from "./process";

self.onmessage = ({ data }: MessageEvent<ToolRequest<ImagesToPdfOptions>>) =>
  void runJob((progress) => imagesToPdf(data.files, data.options, progress));
