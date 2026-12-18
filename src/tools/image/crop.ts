export type CropRect = { x: number; y: number; width: number; height: number };
export const rotations = [0, 90, 180, 270] as const;
export type Rotation = (typeof rotations)[number];

export function validCrop(crop: CropRect, width: number, height: number) {
  return Object.values(crop).every(Number.isInteger)
    && crop.x >= 0 && crop.y >= 0 && crop.width > 0 && crop.height > 0
    && crop.x + crop.width <= width && crop.y + crop.height <= height;
}

export function rotatedSize(crop: CropRect, rotation: Rotation) {
  return rotation === 90 || rotation === 270
    ? { width: crop.height, height: crop.width }
    : { width: crop.width, height: crop.height };
}

export function centerCrop(bounds: CropRect, ratio: number): CropRect {
  const width = Math.max(1, Math.min(bounds.width, Math.round(bounds.height * ratio)));
  const height = Math.max(1, Math.min(bounds.height, Math.round(bounds.width / ratio)));
  return {
    x: bounds.x + Math.floor((bounds.width - width) / 2),
    y: bounds.y + Math.floor((bounds.height - height) / 2),
    width,
    height,
  };
}

export function fitOutputCrop(bounds: CropRect, rotation: Rotation, width: number, height: number) {
  if (width <= 0 || height <= 0) return bounds;
  const sideways = rotation === 90 || rotation === 270;
  return centerCrop(bounds, sideways ? height / width : width / height);
}
