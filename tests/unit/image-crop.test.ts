import { describe, expect, it } from "vitest";
import { centerCrop, fitOutputCrop, rotatedSize } from "../../src/tools/image/crop";

describe("studio framing", () => {
  const crop = { x: 10, y: 20, width: 200, height: 100 };

  it("centers the requested aspect ratio within the selected area", () => {
    expect(centerCrop(crop, 1)).toEqual({ x: 60, y: 20, width: 100, height: 100 });
  });

  it("fits to output orientation after rotating the crop", () => {
    expect(fitOutputCrop(crop, 90, 200, 100)).toEqual({ x: 85, y: 20, width: 50, height: 100 });
    expect(rotatedSize(crop, 270)).toEqual({ width: 100, height: 200 });
  });
});
