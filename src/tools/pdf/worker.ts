import type { PdfPageOptions, ToolRequest } from "../processing";
import { runJob } from "../worker-job";
import { readPdf } from "./document";
import { processPdfPages } from "./process-pages";

async function reportPageCount(file: File) {
  try {
    const pages = (await readPdf(file)).getPageCount();
    if (!pages) throw new Error("This PDF contains no pages.");
    self.postMessage({ pages });
  } catch (error) {
    self.postMessage({ error: error instanceof Error ? error.message : "The PDF could not be opened." });
  }
}

self.onmessage = ({ data }: MessageEvent<ToolRequest<PdfPageOptions> | { inspect: File }>) => {
  if ("inspect" in data) void reportPageCount(data.inspect);
  else void runJob((progress) => processPdfPages(data.files[0], data.options, progress));
};
