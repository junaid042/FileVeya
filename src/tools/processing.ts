import type { CropRect, Rotation } from "./image/crop";

export type ImageFormat = "image/jpeg" | "image/webp" | "image/png";
export type StudioImageOptions = {
  mode: "studio";
  format: ImageFormat | "original";
  width: number;
  height: number;
  crop?: CropRect;
  rotation: Rotation;
  fit?: "cover";
  bytes?: number;
  purpose: "resize" | "crop";
};

export type ImageOptions =
  | { mode: "quality" | "convert"; quality: number; format: ImageFormat }
  | { mode: "dimensions"; width: number; height: number; format: ImageFormat }
  | { mode: "target"; bytes: number; format: ImageFormat }
  | { mode: "crop-rotate"; crop: CropRect; rotation: Rotation; format: ImageFormat }
  | StudioImageOptions
  | { mode: "strip-metadata" };

export type PdfSplitOptions =
  | { mode: "split"; by: "count"; size: number }
  | { mode: "split"; by: "ranges"; pages: string };
export type PdfPageOptions = { mode: "extract" | "reorder"; pages: string } | PdfSplitOptions;
export type ImagesToPdfOptions = {
  mode: "images-to-pdf";
  paper: "a4" | "letter" | "image";
  orientation: "auto" | "portrait" | "landscape";
};
export type ToolOptions = ImageOptions | PdfPageOptions | ImagesToPdfOptions;
export type ToolRequest<Options = ToolOptions> = { files: File[]; options: Options };
export type ToolSettingsProps = {
  file: File;
  dimensions?: { width: number; height: number };
  disabled: boolean;
  onSubmit: (options: ToolOptions) => void;
};

export type ProcessResult = { blob: Blob; name: string; width?: number; height?: number; pages?: number; documents?: number };
export type WorkerReply =
  | { type: "progress"; percent: number; label: string }
  | { type: "done"; result: ProcessResult }
  | { type: "error"; message: string };

export type Progress = (percent: number, label: string) => void;

export const imageFormats = {
  "image/jpeg": { label: "JPEG", ext: "jpg" },
  "image/webp": { label: "WebP", ext: "webp" },
  "image/png": { label: "PNG", ext: "png" },
} satisfies Record<ImageFormat, { label: string; ext: string }>;

export const maxImagePixels = 40_000_000;
export const maxImageSide = 16_384;
export const maxStudioImages = 20;

export function validDimensions(width: number, height: number) {
  return [width, height].every((side) => Number.isInteger(side) && side > 0 && side <= maxImageSide)
    && width * height <= maxImagePixels;
}

export function scaledDimensions(width: number, height: number, factor: number) {
  return { width: Math.max(1, Math.round(width * factor)), height: Math.max(1, Math.round(height * factor)) };
}
