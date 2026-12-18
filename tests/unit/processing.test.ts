import { describe, expect, it, vi } from "vitest";
import { PDFDocument } from "pdf-lib";
import { mergePdfs } from "../../src/tools/merge-pdf/process";
import { scaledDimensions, validDimensions } from "../../src/tools/processing";

async function pdf(name: string, widths: number[]) {
  const document = await PDFDocument.create();
  for (const width of widths) document.addPage([width, 200]);
  return new File([Uint8Array.from(await document.save())], name, { type: "application/pdf" });
}

describe("PDF merge", () => {
  it("copies every page in input order", async () => {
    const progress = vi.fn();
    const result = await mergePdfs([await pdf("b.pdf", [330, 430]), await pdf("a.pdf", [220])], progress);
    const merged = await PDFDocument.load(await result.blob.arrayBuffer());
    expect(merged.getPages().map((page) => page.getWidth())).toEqual([330, 430, 220]);
    expect(result.pages).toBe(3);
    expect(progress).toHaveBeenLastCalledWith(90, "Writing merged PDF");
  });

  it("rejects a corrupt PDF with its filename", async () => {
    const corrupt = new File(["invalid"], "broken.pdf");
    await expect(mergePdfs([await pdf("valid.pdf", [200]), corrupt], vi.fn())).rejects.toThrow("broken.pdf");
  });

  it("requires at least two PDFs", async () => {
    await expect(mergePdfs([], vi.fn())).rejects.toThrow("at least two");
  });
});

describe("image dimensions", () => {
  it("enforces limits for dimensions and memory", () => {
    expect(validDimensions(8000, 5000)).toBe(true);
    expect(validDimensions(8000, 5001)).toBe(false);
    expect(validDimensions(16400, 1)).toBe(false);
    expect(validDimensions(0, 100)).toBe(false);
    expect(validDimensions(40.5, 50)).toBe(false);
  });

  it("rounds dimensions and keeps each side at least one pixel", () => {
    expect(scaledDimensions(301, 151, 0.5)).toEqual({ width: 151, height: 76 });
    expect(scaledDimensions(1, 100, 0.1)).toEqual({ width: 1, height: 10 });
  });
});
