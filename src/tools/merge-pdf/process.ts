import type { ProcessResult, Progress } from "../processing";

export async function mergePdfs(files: File[], progress: Progress): Promise<ProcessResult> {
  if (files.length < 2) throw new Error("Choose at least two PDFs to merge.");
  const { PDFDocument, EncryptedPDFError } = await import("pdf-lib");
  const output = await PDFDocument.create();

  for (const [index, file] of files.entries()) {
    progress(5 + Math.round(index / files.length * 80), `Reading PDF ${index + 1} of ${files.length}`);
    try {
      const source = await PDFDocument.load(await file.arrayBuffer(), { updateMetadata: false, throwOnInvalidObject: true });
      const pages = await output.copyPages(source, source.getPageIndices());
      for (const page of pages) output.addPage(page);
    } catch (error) {
      if (error instanceof EncryptedPDFError) throw new Error(`“${file.name}” is encrypted. Use an unlocked copy.`);
      throw new Error(`“${file.name}” could not be read as a PDF.`);
    }
  }

  const pages = output.getPageCount();
  if (!pages) throw new Error("The selected PDFs contain no pages.");
  progress(90, "Writing merged PDF");
  const bytes = await output.save({ addDefaultPage: false });
  return { blob: new Blob([Uint8Array.from(bytes)], { type: "application/pdf" }), name: "merged.pdf", pages };
}
