import { imageFormats, scaledDimensions, validDimensions, type ImageOptions, type ProcessResult, type Progress } from "../processing";

export async function processImage(file: File, options: ImageOptions, progress: Progress): Promise<ProcessResult> {
  if (typeof OffscreenCanvas === "undefined" || typeof createImageBitmap === "undefined") {
    throw new Error("Image processing requires a browser with worker canvas support.");
  }
  progress(10, "Reading image");
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Error("This image could not be opened. Choose a valid JPEG, PNG, or WebP.");
  });
  let canvas: OffscreenCanvas | undefined;
  try {
    if (!validDimensions(bitmap.width, bitmap.height)) throw new Error("The source image exceeds the supported pixel limits.");
    let width = options.mode === "dimensions" ? options.width : bitmap.width;
    let height = options.mode === "dimensions" ? options.height : bitmap.height;
    if (!validDimensions(width, height)) throw new Error("Enter dimensions within the supported pixel limits.");

    const surface = new OffscreenCanvas(width, height);
    canvas = surface;
    const context = surface.getContext("2d", { alpha: options.format !== "image/jpeg" });
    if (!context) throw new Error("Could not create an image canvas.");
    const draw = () => {
      if (surface.width !== width) surface.width = width;
      if (surface.height !== height) surface.height = height;
      context.clearRect(0, 0, width, height);
      if (options.format === "image/jpeg") {
        context.fillStyle = "#fff";
        context.fillRect(0, 0, width, height);
      }
      context.imageSmoothingQuality = "high";
      context.drawImage(bitmap, 0, 0, width, height);
    };
    const encode = async (quality: number) => {
      const blob = await surface.convertToBlob({ type: options.format, quality });
      if (blob.type !== options.format) throw new Error("This output format is unavailable in your browser. Choose another format.");
      return blob;
    };

    progress(35, "Encoding image");
    draw();
    let blob = await encode(options.mode === "quality" ? options.quality : 0.92);
    if (options.mode === "target") {
      const target = options.bytes;
      if (!Number.isSafeInteger(target) || target <= 0) throw new Error("Enter a valid target file size.");
      // Try quality first at each size, then reduce dimensions if required.
      for (let attempt = 0; blob.size > target && attempt < 20; attempt++) {
        progress(40 + attempt * 2, "Fitting target file size");
        if (options.format !== "image/png") {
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
    const suffix = options.mode === "quality" ? "compressed" : "resized";
    const stem = file.name.replace(/\.[^.]+$/, "") || "image";
    return { blob, name: `${stem}-${suffix}.${imageFormats[options.format].ext}`, width, height };
  } finally {
    bitmap.close();
    if (canvas) {
      canvas.width = 1;
      canvas.height = 1;
    }
  }
}
