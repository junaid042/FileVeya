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
