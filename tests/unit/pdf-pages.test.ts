import { PDFDocument } from "pdf-lib";
import { describe, expect, it, vi } from "vitest";
import { parsePageGroups } from "../../src/tools/pdf/page-selection";
import { processPdfPages } from "../../src/tools/pdf/process-pages";

async function fixturePdf() {
  const document = await PDFDocument.create();
  for (const width of [110, 220, 330, 440]) document.addPage([width, 500]);
  return new File([Uint8Array.from(await document.save())], "fixture.pdf");
}

describe("PDF page selection", () => {
  it("preserves order and range boundaries", () => {
    expect(parsePageGroups("4, 1 - 2", 4)).toEqual([[3], [0, 1]]);
  });

  it.each(["1, 1-2", "3-2", "0", "5", "1,", "one"])("rejects %s", (selection) => {
    expect(() => parsePageGroups(selection, 4)).toThrow();
  });

  it("extracts the selected page content in the specified order", async () => {
    const output = await processPdfPages(await fixturePdf(), { mode: "extract", pages: "4, 1-2" }, vi.fn());
    const pdf = await PDFDocument.load(await output.blob.arrayBuffer());
    expect(pdf.getPages().map((page) => page.getWidth())).toEqual([440, 110, 220]);
    expect(output.name).toBe("fixture-extracted.pdf");
  });

  it("reorders every page and rejects missing pages", async () => {
    const source = await fixturePdf();
    const output = await processPdfPages(source, { mode: "reorder", pages: "4, 2, 1, 3" }, vi.fn());
    const pdf = await PDFDocument.load(await output.blob.arrayBuffer());
    expect(pdf.getPages().map((page) => page.getWidth())).toEqual([440, 220, 110, 330]);
    await expect(processPdfPages(source, { mode: "reorder", pages: "2-4" }, vi.fn())).rejects.toThrow("Include all 4");
  });
});
