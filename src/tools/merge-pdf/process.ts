import type { ProcessResult, Progress } from "../processing";
import { copyPdfPages, readPdf, savePdf } from "../pdf/document";

export async function mergePdfs(files: File[], progress: Progress): Promise<ProcessResult> {
  if (files.length < 2) throw new Error("Choose at least two PDFs to merge.");
  const { PDFDocument } = await import("pdf-lib");
  const output = await PDFDocument.create();

  for (const [index, file] of files.entries()) {
    progress(5 + Math.round(index / files.length * 80), `Reading PDF ${index + 1} of ${files.length}`);
    const source = await readPdf(file);
    await copyPdfPages(output, source, source.getPageIndices());
  }

  const pages = output.getPageCount();
  if (!pages) throw new Error("The selected PDFs contain no pages.");
  progress(90, "Writing merged PDF");
  return savePdf(output, "merged.pdf");
}
