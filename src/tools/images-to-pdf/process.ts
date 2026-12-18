import { decodeImage, encodeImage } from "../image/codec";
import { savePdf } from "../pdf/document";
import { scaledDimensions, type ImagesToPdfOptions, type Progress } from "../processing";

const maxEncodedBytes = 180 * 1024 ** 2;
const printMargin = 24;

export async function imagesToPdf(files: File[], options: ImagesToPdfOptions, progress: Progress) {
  if (!files.length) throw new Error("Choose one or more images to create a PDF.");
  const { PDFDocument, PageSizes } = await import("pdf-lib");
  const document = await PDFDocument.create();
  let totalBytes = 0;
  for (const [index, file] of files.entries()) {
    progress(5 + Math.floor(index / files.length * 80), `Adding image ${index + 1} of ${files.length}`);
    const { bitmap, format } = await decodeImage(file).catch((error: unknown) => {
      throw new Error(`“${file.name}”: ${error instanceof Error ? error.message : "Image could not be decoded."}`);
    });
    let surface: OffscreenCanvas | undefined;
    try {
      const original = options.paper === "image";
      const landscape = options.orientation === "landscape" || (options.orientation === "auto" && bitmap.width > bitmap.height);
      const [short, long] = options.paper === "letter" ? PageSizes.Letter : PageSizes.A4;
      const [pageWidth, pageHeight] = original
        ? [bitmap.width * 0.75, bitmap.height * 0.75]
        : landscape ? [long, short] : [short, long];
      const margin = original ? 0 : printMargin;
      const fit = Math.min((pageWidth - 2 * margin) / bitmap.width, (pageHeight - 2 * margin) / bitmap.height);
      const drawWidth = bitmap.width * fit;
      const drawHeight = bitmap.height * fit;
      // Keep full-size originals. Standard paper caps the raster at 300 dpi.
      const raster = scaledDimensions(bitmap.width, bitmap.height, original ? 1 : Math.min(1, fit * 300 / 72));
      surface = new OffscreenCanvas(raster.width, raster.height);
      const jpeg = format === "image/jpeg";
      const context = surface.getContext("2d", { alpha: !jpeg });
      if (!context) throw new Error("Could not create an image canvas.");
      context.imageSmoothingQuality = "high";
      context.drawImage(bitmap, 0, 0, raster.width, raster.height);
      const image = await encodeImage(surface, jpeg ? "image/jpeg" : "image/png", 0.96);
      totalBytes += image.size;
      if (totalBytes > maxEncodedBytes) throw new Error("The rendered images exceed the PDF size limit. Try fewer images or a standard paper size.");
      const data = await image.arrayBuffer();
      const embedded = jpeg ? await document.embedJpg(data) : await document.embedPng(data);
      document.addPage([pageWidth, pageHeight]).drawImage(embedded, {
        x: (pageWidth - drawWidth) / 2, y: (pageHeight - drawHeight) / 2, width: drawWidth, height: drawHeight,
      });
    } finally {
      bitmap.close();
      if (surface) {
        surface.width = 1;
        surface.height = 1;
      }
    }
  }
  progress(92, "Writing PDF");
  return savePdf(document, "images.pdf");
}
