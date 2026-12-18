import type { PDFDocument } from "pdf-lib";

export async function readPdf(file: File) {
  const { PDFDocument, EncryptedPDFError } = await import("pdf-lib");
  try {
    return await PDFDocument.load(await file.arrayBuffer(), { updateMetadata: false, throwOnInvalidObject: true });
  } catch (error) {
    if (error instanceof EncryptedPDFError) throw new Error(`“${file.name}” is encrypted. Use an unlocked copy.`);
    throw new Error(`“${file.name}” could not be read as a PDF.`);
  }
}

export async function copyPdfPages(target: PDFDocument, source: PDFDocument, indices: number[]) {
  for (const page of await target.copyPages(source, indices)) target.addPage(page);
}

export async function reorderPdfPages(document: PDFDocument, indices: number[]) {
  const { PDFName, PDFPageLeaf } = await import("pdf-lib");
  const pages = document.getPages();
  const inheritedKeys = PDFPageLeaf.InheritableEntries.map((key) => PDFName.of(key));
  for (const { node } of pages) {
    // Preserve values from the old page tree before moving the original page references.
    for (const key of inheritedKeys) {
      if (node.has(key)) continue;
      const value = node.getInheritableAttribute(key);
      if (value) node.set(key, value);
    }
  }
  for (let index = pages.length - 1; index >= 0; index--) document.removePage(index);
  for (const index of indices) document.addPage(pages[index]);
}

export async function serializePdf(document: PDFDocument) {
  const bytes = await document.save({ addDefaultPage: false });
  return bytes.buffer instanceof ArrayBuffer
    ? new Uint8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength)
    : Uint8Array.from(bytes);
}

export async function savePdf(document: PDFDocument, name: string) {
  const data = await serializePdf(document);
  return { blob: new Blob([data], { type: "application/pdf" }), name, pages: document.getPageCount() };
}
