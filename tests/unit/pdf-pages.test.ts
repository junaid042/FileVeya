import { PDFDocument, PDFName, PDFNumber, PDFPageTree } from "pdf-lib";
import { unzipSync } from "fflate";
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

  it("preserves the document form, page references, and inherited rotation during reordering", async () => {
    const original = await PDFDocument.create();
    const first = original.addPage([110, 160]);
    const second = original.addPage([220, 160]);
    const rotation = PDFName.of("Rotate");
    const root = original.catalog.Pages();
    const branch = PDFPageTree.withContext(original.context, original.context.getObjectRef(root)!);
    const branchRef = original.context.register(branch);
    root.removeLeafNode(0);
    branch.pushLeafNode(first.ref);
    first.node.setParent(branchRef);
    branch.set(rotation, PDFNumber.of(90));
    root.pushTreeNode(branchRef);
    original.setTitle("Form packet");
    const field = original.getForm().createTextField("label");
    field.setText("Preserved");
    field.addToPage(second);
    const file = new File([Uint8Array.from(await original.save())], "forms.pdf");
    const output = await processPdfPages(file, { mode: "reorder", pages: "2, 1" }, vi.fn());
    const saved = await PDFDocument.load(await output.blob.arrayBuffer());
    expect(saved.getTitle()).toBe("Form packet");
    expect(saved.getForm().getTextField("label").getText()).toBe("Preserved");
    expect(saved.getPages().map((page) => page.ref.toString())).toEqual([first.ref.toString(), second.ref.toString()]);
    expect(saved.getPage(0).getRotation().angle).toBe(90);
  });

  it.each([
    [{ mode: "split", by: "count", size: 3 } as const, [[110, 220, 330], [440]]],
    [{ mode: "split", by: "ranges", pages: "3-4, 1" } as const, [[330, 440], [110]]],
  ])("writes independently readable PDFs to a ZIP (%j)", async (options, widths) => {
    const output = await processPdfPages(await fixturePdf(), options, vi.fn());
    const entries = unzipSync(new Uint8Array(await output.blob.arrayBuffer()));
    expect(Object.keys(entries)).toEqual(["part-1.pdf", "part-2.pdf"]);
    for (const [index, bytes] of Object.values(entries).entries()) {
      const part = await PDFDocument.load(bytes);
      expect(part.getPages().map((page) => page.getWidth())).toEqual(widths[index]);
    }
  });
});
