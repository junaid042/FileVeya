import { describe, expect, it } from "vitest";
import { centerCrop, dragCrop, fitOutputCrop, rotateCrop, rotatedSize } from "../../src/tools/image/crop";

describe("studio framing", () => {
  const crop = { x: 10, y: 20, width: 200, height: 100 };

  it("centers the requested aspect ratio within the selected area", () => {
    expect(centerCrop(crop, 1)).toEqual({ x: 60, y: 20, width: 100, height: 100 });
  });

  it("fits to output orientation after rotating the crop", () => {
    expect(fitOutputCrop(crop, 90, 200, 100)).toEqual({ x: 85, y: 20, width: 50, height: 100 });
    expect(rotatedSize(crop, 270)).toEqual({ width: 100, height: 200 });
  });

  it("maps a crop between the original and rotated image", () => {
    const source = { width: 300, height: 160 };
    const rotated = rotateCrop(crop, source, 90);
    expect(rotated).toEqual({ x: 40, y: 10, width: 100, height: 200 });
    expect(rotateCrop(rotated, { width: 160, height: 300 }, 270)).toEqual(crop);
  });

  it("clamps crop moves and anchors a fixed-aspect resize", () => {
    const bounds = { width: 300, height: 160 };
    expect(dragCrop(crop, bounds, "move", { x: 400, y: -50 })).toEqual({ x: 100, y: 0, width: 200, height: 100 });
    expect(dragCrop(crop, bounds, "nw", { x: 100, y: 35 }, 2)).toEqual({ x: 110, y: 70, width: 100, height: 50 });
  });
});
