import type { PdfPageOptions, Progress } from "../processing";
import { copyPdfPages, readPdf, savePdf } from "./document";
import { parsePageGroups, parsePageOrder } from "./page-selection";

export async function processPdfPages(file: File, options: PdfPageOptions, progress: Progress) {
  progress(10, "Reading PDF");
  const source = await readPdf(file);
  const stem = file.name.replace(/\.pdf$/i, "") || "document";
  if (options.mode === "split") {
    const { splitPdf } = await import("./split");
    return splitPdf(source, stem, options, progress);
  }
  const pageCount = source.getPageCount();
  const selection = options.mode === "reorder"
    ? parsePageOrder(options.pages, pageCount)
    : parsePageGroups(options.pages, pageCount).flat();
  const { PDFDocument } = await import("pdf-lib");
  const target = await PDFDocument.create();
  progress(55, "Copying selected pages");
  await copyPdfPages(target, source, selection);
  progress(90, "Writing PDF");
  const suffix = options.mode === "reorder" ? "reordered" : "extracted";
  return savePdf(target, `${stem}-${suffix}.pdf`);
}
