import type { PdfPageOptions, Progress } from "../processing";
import { copyPdfPages, readPdf, savePdf } from "./document";
import { parsePageGroups } from "./page-selection";

export async function processPdfPages(file: File, options: PdfPageOptions, progress: Progress) {
  progress(10, "Reading PDF");
  const source = await readPdf(file);
  const selection = parsePageGroups(options.pages, source.getPageCount()).flat();
  const { PDFDocument } = await import("pdf-lib");
  const target = await PDFDocument.create();
  progress(55, "Copying selected pages");
  await copyPdfPages(target, source, selection);
  progress(90, "Writing PDF");
  const stem = file.name.replace(/\.pdf$/i, "") || "document";
  return savePdf(target, `${stem}-extracted.pdf`);
}
