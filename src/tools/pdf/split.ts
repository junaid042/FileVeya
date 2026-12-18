import { Zip, ZipPassThrough } from "fflate";
import type { PDFDocument } from "pdf-lib";
import type { PdfSplitOptions, Progress } from "../processing";
import { copyPdfPages, serializePdf } from "./document";
import { parsePageGroups } from "./page-selection";

const maxParts = 500;
const maxOutputBytes = 300 * 1024 ** 2;

function getGroups(options: PdfSplitOptions, count: number) {
  if (!count) throw new Error("This PDF contains no pages.");
  if (options.by === "ranges") {
    const groups = parsePageGroups(options.pages, count);
    if (groups.length > maxParts) throw new Error(`Choose at most ${maxParts} ranges per split.`);
    return groups;
  }
  if (!Number.isSafeInteger(options.size) || options.size < 1) throw new Error("Enter a positive number of pages per PDF.");
  const size = options.size;
  const parts = Math.ceil(count / size);
  if (parts > maxParts) throw new Error(`A split can produce up to ${maxParts} PDFs. Increase the pages per PDF.`);
  return Array.from({ length: parts }, (_, part) =>
    Array.from({ length: Math.min(size, count - part * size) }, (_, page) => part * size + page));
}

export async function splitPdf(source: PDFDocument, stem: string, options: PdfSplitOptions, progress: Progress) {
  const groups = getGroups(options, source.getPageCount());
  const { PDFDocument } = await import("pdf-lib");
  const chunks: BlobPart[] = [];
  const zip = new Zip((error, chunk) => {
    if (error) throw error;
    chunks.push(chunk);
  });
  let size = 0;
  try {
    for (const [index, group] of groups.entries()) {
      progress(20 + Math.floor(70 * index / groups.length), `Writing PDF ${index + 1} of ${groups.length}`);
      const target = await PDFDocument.create();
      await copyPdfPages(target, source, group);
      const bytes = await serializePdf(target);
      size += bytes.byteLength;
      if (size > maxOutputBytes) throw new Error("The split exceeds the 300 MB output limit. Select fewer pages per run.");
      const name = `part-${String(index + 1).padStart(String(groups.length).length, "0")}.pdf`;
      const entry = new ZipPassThrough(name);
      zip.add(entry);
      entry.push(bytes, true);
    }
    progress(95, "Preparing ZIP download");
    zip.end();
    return { blob: new Blob(chunks, { type: "application/zip" }), name: `${stem}-split.zip`, documents: groups.length };
  } catch (error) {
    zip.terminate();
    throw error;
  }
}
