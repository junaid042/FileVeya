import { imageFormats, scaledDimensions, validDimensions, type ImageOptions, type ProcessResult, type Progress } from "../processing";
import { decodeImage, encodeImage } from "./codec";
import { fitOutputCrop, rotatedSize, validCrop } from "./crop";

export async function processImage(file: File, options: ImageOptions, progress: Progress): Promise<ProcessResult> {
  progress(10, "Reading image");
  const { bitmap, format: sourceFormat } = await decodeImage(file);
  const format = options.mode === "strip-metadata" || options.format === "original" ? sourceFormat : options.format;
  let canvas: OffscreenCanvas | undefined;
  try {
    const transform = options.mode === "crop-rotate" || options.mode === "studio" ? options : undefined;
    let crop = transform?.crop ?? { x: 0, y: 0, width: bitmap.width, height: bitmap.height };
    let { width, height } = options.mode === "dimensions" || options.mode === "studio" ? options : bitmap;
    if (transform && !validCrop(crop, bitmap.width, bitmap.height)) throw new Error("Choose a crop area within the image bounds.");
    if (options.mode === "crop-rotate") ({ width, height } = rotatedSize(crop, options.rotation));
    if (!validDimensions(width, height)) throw new Error("Enter dimensions within the supported pixel limits.");
    if (options.mode === "studio" && options.fit === "cover") {
      crop = fitOutputCrop(crop, options.rotation, width, height);
    }

    const surface = new OffscreenCanvas(width, height);
    canvas = surface;
    const context = surface.getContext("2d", { alpha: format !== "image/jpeg" });
    if (!context) throw new Error("Could not create an image canvas.");
    const draw = () => {
      if (surface.width !== width) surface.width = width;
      if (surface.height !== height) surface.height = height;
      context.clearRect(0, 0, width, height);
      if (format === "image/jpeg") {
        context.fillStyle = "#fff";
        context.fillRect(0, 0, width, height);
      }
      context.imageSmoothingQuality = "high";
      if (transform) {
        const { rotation } = transform;
        const target = rotatedSize({ x: 0, y: 0, width, height }, rotation);
        context.save();
        context.translate(width / 2, height / 2);
        context.rotate(rotation * Math.PI / 180);
        context.drawImage(bitmap, crop.x, crop.y, crop.width, crop.height, -target.width / 2, -target.height / 2, target.width, target.height);
        context.restore();
      } else context.drawImage(bitmap, 0, 0, width, height);
    };
    const encode = (quality: number) => encodeImage(surface, format, quality);

    progress(35, "Encoding image");
    draw();
    let blob = await encode("quality" in options ? options.quality : options.mode === "strip-metadata" ? 0.98 : 0.92);
    const target = options.mode === "target" || options.mode === "studio" ? options.bytes : undefined;
    if (target !== undefined) {
      if (!Number.isSafeInteger(target) || target <= 0) throw new Error("Enter a valid target file size.");
      // Try quality first at each size, then reduce dimensions if required.
      for (let attempt = 0; blob.size > target && attempt < 20; attempt++) {
        progress(40 + attempt * 2, "Fitting target file size");
        if (format !== "image/png") {
          const smallest = await encode(0.08);
          if (smallest.size < blob.size) blob = smallest;
          if (smallest.size <= target) {
            let low = 0.08;
            let high = 0.92;
            for (let step = 0; step < 7; step++) {
              const quality = (low + high) / 2;
              const candidate = await encode(quality);
              if (candidate.size <= target) {
                blob = candidate;
                low = quality;
              } else high = quality;
            }
            break;
          }
        }
        if (width === 1 && height === 1) break;
        const ratio = Math.max(0.2, Math.min(0.85, Math.sqrt(target / blob.size) * 0.9));
        const next = scaledDimensions(width, height, ratio);
        if (next.width === width && next.height === height) {
          if (width >= height) next.width--;
          else next.height--;
        }
        ({ width, height } = next);
        draw();
        blob = await encode(0.92);
      }
      if (blob.size > target) throw new Error("This image could not fit the target. Try a larger file size or another format.");
    }

    progress(95, "Preparing download");
    const suffix = {
      quality: "compressed", convert: "converted", dimensions: "resized", target: "resized",
      "strip-metadata": "clean", "crop-rotate": "edited", studio: options.mode === "studio" && options.purpose === "crop" ? "edited" : "resized",
    }[options.mode];
    const stem = file.name.replace(/\.[^.]+$/, "") || "image";
    return { blob, name: `${stem}-${suffix}.${imageFormats[format].ext}`, width, height };
  } finally {
    bitmap.close();
    if (canvas) {
      canvas.width = 1;
      canvas.height = 1;
    }
  }
}
