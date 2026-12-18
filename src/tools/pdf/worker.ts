import type { PdfPageOptions, ToolRequest } from "../processing";
import { runJob } from "../worker-job";
import { processPdfPages } from "./process-pages";

self.onmessage = ({ data }: MessageEvent<ToolRequest<PdfPageOptions>>) =>
  void runJob((progress) => processPdfPages(data.files[0], data.options, progress));
