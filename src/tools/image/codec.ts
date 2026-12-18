import { validDimensions, type ImageFormat } from "../processing";

const unreadable = "This image could not be opened. Choose a valid JPEG, PNG, or WebP.";

export async function readImageFormat(file: Blob): Promise<ImageFormat> {
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  if ([255, 216, 255].every((byte, index) => bytes[index] === byte)) return "image/jpeg";
  if ([137, 80, 78, 71, 13, 10, 26, 10].every((byte, index) => bytes[index] === byte)) return "image/png";
  const header = String.fromCharCode(...bytes);
  if (header.startsWith("RIFF") && header.slice(8) === "WEBP") return "image/webp";
  throw new Error(unreadable);
}

export async function decodeImage(file: File) {
  if (typeof OffscreenCanvas === "undefined" || typeof createImageBitmap === "undefined") {
    throw new Error("Image processing requires a browser with worker canvas support.");
  }
  const format = await readImageFormat(file);
  const bitmap = await createImageBitmap(file).catch(() => { throw new Error(unreadable); });
  if (!validDimensions(bitmap.width, bitmap.height)) {
    bitmap.close();
    throw new Error("The source image exceeds the supported pixel limits.");
  }
  return { bitmap, format };
}

export async function encodeImage(surface: OffscreenCanvas, format: ImageFormat, quality: number) {
  const blob = await surface.convertToBlob({ type: format, quality });
  if (blob.type !== format) throw new Error("This output format is unavailable in your browser. Choose another format.");
  return blob;
}
