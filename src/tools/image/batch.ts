import { maxStudioImages, type StudioImageOptions, type ToolRequest, type Progress } from "../processing";
import { createZipArchive } from "../zip-archive";
import { processImage } from "./process";

const maxBatchBytes = 180 * 1024 ** 2;

export async function processImageBatch({ files, options }: ToolRequest<StudioImageOptions[]>, progress: Progress) {
  if (files.length < 2 || files.length > maxStudioImages || files.length !== options.length) {
    throw new Error(`Choose between 2 and ${maxStudioImages} images for a ZIP export.`);
  }
  const archive = createZipArchive();
  let size = 0;
  try {
    for (const [index, file] of files.entries()) {
      const result = await processImage(file, options[index], (percent, label) =>
        progress(Math.floor((index + percent / 100) * 95 / files.length), `Image ${index + 1} of ${files.length} · ${label}`)
      ).catch((error: unknown) => {
        throw new Error(`“${file.name}”: ${error instanceof Error ? error.message : "Processing failed."}`);
      });
      size += result.blob.size;
      if (size > maxBatchBytes) throw new Error("The ZIP would exceed 180 MB. Export fewer images at once.");
      const number = String(index + 1).padStart(String(files.length).length, "0");
      archive.add(`${number}-${result.name.replace(/[\\/:*?"<>|\u0000]/g, "_")}`, new Uint8Array(await result.blob.arrayBuffer()));
    }
    progress(97, "Preparing ZIP download");
    return { blob: archive.finish(), name: "fileveya-images.zip" };
  } catch (error) {
    archive.terminate();
    throw error;
  }
}
