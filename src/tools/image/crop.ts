export type CropRect = { x: number; y: number; width: number; height: number };
export const rotations = [0, 90, 180, 270] as const;
export type Rotation = (typeof rotations)[number];

export function validCrop(crop: CropRect, width: number, height: number) {
  return Object.values(crop).every(Number.isInteger)
    && crop.x >= 0 && crop.y >= 0 && crop.width > 0 && crop.height > 0
    && crop.x + crop.width <= width && crop.y + crop.height <= height;
}

export function rotatedSize(crop: { width: number; height: number }, rotation: Rotation) {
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

export function rotateCrop(crop: CropRect, bounds: { width: number; height: number }, rotation: Rotation): CropRect {
  if (rotation === 90) return { x: bounds.height - crop.y - crop.height, y: crop.x, width: crop.height, height: crop.width };
  if (rotation === 180) return { ...crop, x: bounds.width - crop.x - crop.width, y: bounds.height - crop.y - crop.height };
  if (rotation === 270) return { x: crop.y, y: bounds.width - crop.x - crop.width, width: crop.height, height: crop.width };
  return crop;
}

export const cropHandles = ["nw", "n", "ne", "e", "se", "s", "sw", "w"] as const;
export type CropHandle = (typeof cropHandles)[number];
type Point = { x: number; y: number };
type Bounds = { width: number; height: number };
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function dragCrop(rect: CropRect, bounds: Bounds, action: CropHandle | "move", delta: Point, ratio?: number): CropRect {
  if (action === "move") {
    return { ...rect, x: clamp(rect.x + delta.x, 0, bounds.width - rect.width), y: clamp(rect.y + delta.y, 0, bounds.height - rect.height) };
  }
  const horizontal = action.includes("e") ? 1 : action.includes("w") ? -1 : 0;
  const vertical = action.includes("s") ? 1 : action.includes("n") ? -1 : 0;
  const anchorX = horizontal === 1 ? rect.x : horizontal === -1 ? rect.x + rect.width : rect.x + rect.width / 2;
  const anchorY = vertical === 1 ? rect.y : vertical === -1 ? rect.y + rect.height : rect.y + rect.height / 2;
  const maxWidth = horizontal === 1 ? bounds.width - anchorX : horizontal === -1 ? anchorX : 2 * Math.min(anchorX, bounds.width - anchorX);
  const maxHeight = vertical === 1 ? bounds.height - anchorY : vertical === -1 ? anchorY : 2 * Math.min(anchorY, bounds.height - anchorY);
  let width = clamp(rect.width + horizontal * delta.x, 1, maxWidth);
  let height = clamp(rect.height + vertical * delta.y, 1, maxHeight);
  if (ratio) {
    const fromWidth = !vertical || (horizontal && Math.abs(delta.x) >= Math.abs(delta.y) * ratio);
    const wanted = fromWidth ? width : height * ratio;
    width = clamp(Math.round(Math.min(wanted, maxWidth, maxHeight * ratio)), 1, maxWidth);
    height = clamp(Math.round(width / ratio), 1, maxHeight);
  }
  return {
    x: Math.round(anchorX - width * (1 - horizontal) / 2),
    y: Math.round(anchorY - height * (1 - vertical) / 2),
    width,
    height,
  };
}
