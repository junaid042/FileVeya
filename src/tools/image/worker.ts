import { processImage } from "./process";
import type { ImageOptions, ToolRequest } from "../processing";
import { runJob } from "../worker-job";

self.onmessage = ({ data }: MessageEvent<ToolRequest<ImageOptions>>) =>
  void runJob((progress) => processImage(data.files[0], data.options, progress));
