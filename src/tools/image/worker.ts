import { processImage } from "./process";
import type { ImageOptions } from "../processing";
import { runJob } from "../worker-job";

self.onmessage = ({ data }: MessageEvent<{ file: File; options: ImageOptions }>) =>
  void runJob((progress) => processImage(data.file, data.options, progress));
