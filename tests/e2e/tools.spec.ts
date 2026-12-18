import { readFile } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";
import { unzipSync } from "fflate";
import { PDFDocument } from "pdf-lib";

async function makePdf(name: string, widths: number | number[]) {
  const pdf = await PDFDocument.create();
  for (const width of [widths].flat()) pdf.addPage([width, 200]);
  return { name, mimeType: "application/pdf", buffer: Buffer.from(await pdf.save()) };
}

async function imageFixture(page: Page, name = "photo.png") {
  const png = await page.evaluate(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 480;
    canvas.height = 320;
    const context = canvas.getContext("2d")!;
    const pixels = context.createImageData(480, 320);
    let seed = 12345;
    for (let i = 0; i < pixels.data.length; i += 4) {
      for (let channel = 0; channel < 3; channel++) {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        pixels.data[i + channel] = seed >>> 24;
      }
      pixels.data[i + 3] = 255;
    }
    context.putImageData(pixels, 0, 0);
    return canvas.toDataURL("image/png").split(",")[1];
  });
  return { name, mimeType: "image/png", buffer: Buffer.from(png, "base64") };
}

async function download(page: Page) {
  const pending = page.waitForEvent("download");
  await page.getByRole("link", { name: "Download" }).click();
  const file = await pending;
  return { name: file.suggestedFilename(), bytes: await readFile(await file.path()) };
}

test("homepage filters, persists theme, and fits a mobile viewport", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Simple tools. Private files.");
  await expect(page.locator("#tools .tool-card")).toHaveCount(10);
  await page.getByRole("button", { name: "PDF", exact: true }).click();
  await expect(page.getByRole("link", { name: /Merge PDFs/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /Resize Image/ })).toHaveCount(0);
  await page.getByRole("button", { name: "Image", exact: true }).click();
  await expect(page.getByRole("link", { name: /Resize Image/ })).toBeVisible();
  await page.getByRole("button", { name: "Toggle color theme" }).click();
  await expect(page.locator("html")).toHaveClass("dark");
  await page.reload();
  await expect(page.locator("html")).toHaveClass("dark");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  const navigation = page.waitForResponse((response) =>
    response.request().resourceType() === "document" && new URL(response.url()).pathname === "/tools/resize-image/");
  await page.getByRole("link", { name: /Resize Image/ }).click();
  expect((await navigation).ok()).toBe(true);
  await expect(page.getByRole("heading", { level: 1, name: "Resize Image" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test("alternates tool pairs with equal-width, offset single cards on wider screens", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/#tools");
  const cards = page.locator("#tools .tool-card");
  await expect(cards).toHaveCount(10);
  await expect(cards.nth(2).getByRole("heading", { name: "Resize Image" })).toBeVisible();
  const bounds = await cards.evaluateAll((items) => items.slice(0, 4).map((item) => {
    const { x, y, width, height } = item.getBoundingClientRect();
    return { x, y, width, height };
  }));
  const [left, right, featured, next] = bounds;
  expect(left.width).toBeGreaterThan(500);
  expect(left.height).toBeGreaterThanOrEqual(238);
  expect(right.x).toBeGreaterThan(left.x + left.width);
  expect(right.y).toBeGreaterThan(left.y);
  expect(right.y).toBeLessThan(left.y + left.height / 2);
  expect(featured.width).toBeCloseTo(left.width);
  expect(featured.height).toBeCloseTo(left.height);
  const center = (left.x + right.x + right.width) / 2;
  const featureCenter = featured.x + featured.width / 2;
  expect(featureCenter).toBeLessThan(center);
  expect(featureCenter).toBeGreaterThan(left.x + left.width / 2);
  expect(next.x).toBe(left.x);
  const spaceAbove = featured.y - (right.y + right.height);
  const spaceBelow = next.y - (featured.y + featured.height);
  expect(spaceAbove).toBeGreaterThan(0);
  expect(spaceAbove).toBeLessThan(spaceBelow);
  await page.setViewportSize({ width: 820, height: 900 });
  const tabletLeft = await cards.nth(0).boundingBox();
  const tabletRight = await cards.nth(1).boundingBox();
  const tabletSingle = await cards.nth(2).boundingBox();
  expect(tabletRight!.x).toBeGreaterThan(tabletLeft!.x);
  expect(tabletRight!.y).toBeGreaterThan(tabletLeft!.y);
  expect(tabletSingle!.width).toBeCloseTo(tabletLeft!.width);
  await page.setViewportSize({ width: 360, height: 800 });
  const phoneLeft = await cards.nth(0).boundingBox();
  const phoneRight = await cards.nth(1).boundingBox();
  const phoneSingle = await cards.nth(2).boundingBox();
  expect(phoneRight!.x).toBe(phoneLeft!.x);
  expect(phoneRight!.y).toBeGreaterThan(phoneLeft!.y + phoneLeft!.height);
  expect(phoneSingle!.x).toBe(phoneLeft!.x);
  expect(phoneSingle!.width).toBe(phoneLeft!.width);
});

test("merge downloads reordered pages without uploading data", async ({ page }) => {
  const requests: string[] = [];
  page.on("request", (request) => {
    if (!request.url().startsWith("http://localhost:4173/") || !["GET", "HEAD"].includes(request.method()) || request.postData()) {
      requests.push(`${request.method()} ${request.url()}`);
    }
  });
  await page.goto("/tools/merge-pdf/");
  expect(page.workers()).toHaveLength(0);
  await page.getByLabel("PDF files", { exact: true }).setInputFiles([await makePdf("first.pdf", 220), await makePdf("second.pdf", 320)]);
  await expect(page.getByRole("link", { name: /Preview first.pdf/ })).toBeVisible();
  await page.getByRole("button", { name: "Move second.pdf up" }).click();
  const pendingWorker = page.waitForEvent("worker");
  await page.getByRole("button", { name: "Merge PDFs" }).click();
  await pendingWorker;
  const file = await download(page);
  const pdf = await PDFDocument.load(file.bytes);
  expect(pdf.getPages().map((item) => item.getWidth())).toEqual([320, 220]);
  expect(file.name).toBe("merged.pdf");
  expect(requests).toEqual([]);
});

test("compresses a valid image to smaller WebP bytes", async ({ page }) => {
  await page.goto("/tools/compress-image/");
  const fixture = await imageFixture(page);
  const data = await page.evaluateHandle(({ bytes, name }) => {
    const transfer = new DataTransfer();
    const decoded = Uint8Array.from(atob(bytes), (character) => character.charCodeAt(0));
    transfer.items.add(new File([decoded], name, { type: "image/png" }));
    return transfer;
  }, { bytes: fixture.buffer.toString("base64"), name: fixture.name });
  await page.locator(".drop-zone").dispatchEvent("drop", { dataTransfer: data });
  await expect(page.getByText(/480 × 320 px/)).toBeVisible();
  await page.getByRole("button", { name: "Compress image" }).click();
  const file = await download(page);
  expect(file.name).toBe("photo-compressed.webp");
  expect(file.bytes.toString("ascii", 8, 12)).toBe("WEBP");
  expect(file.bytes.length).toBeLessThan(fixture.buffer.length);
});

test("resizes to exact dimensions and then to a verified file-size limit", async ({ page }) => {
  await page.goto("/tools/resize-image/");
  await page.getByLabel("Image files", { exact: true }).setInputFiles(await imageFixture(page));
  await expect(page.getByLabel("Width (px)")).toHaveValue("480");
  await page.getByLabel("Width (px)").fill("120");
  await expect(page.getByLabel("Height (px)")).toHaveValue("80");
  await page.getByLabel("Output format").selectOption("image/png");
  await page.getByRole("button", { name: "Resize image" }).click();
  const exact = await download(page);
  expect(exact.bytes.readUInt32BE(16)).toBe(120);
  expect(exact.bytes.readUInt32BE(20)).toBe(80);

  await page.getByLabel("Maximum file size").fill("1");
  await page.getByRole("button", { name: "Resize image" }).click();
  const targeted = await download(page);
  expect(targeted.bytes.length).toBeLessThanOrEqual(1024);
});

test("shows a recoverable error for a corrupt image", async ({ page }) => {
  await page.goto("/tools/compress-image/");
  await page.getByLabel("Image file", { exact: true }).setInputFiles({
    name: "bad.png", mimeType: "image/png", buffer: Buffer.from("invalid"),
  });
  await page.getByRole("button", { name: "Compress image" }).click();
  await expect(page.getByRole("main").getByRole("alert")).toContainText("could not be opened");
  await page.getByLabel("Image file", { exact: true }).setInputFiles(await imageFixture(page));
  await page.getByRole("button", { name: "Compress image" }).click();
  await expect(page.getByRole("link", { name: "Download" })).toBeVisible();
});

test("converts a PNG to JPEG without changing its dimensions", async ({ page }) => {
  await page.goto("/tools/convert-image/");
  await page.getByLabel("Image file", { exact: true }).setInputFiles(await imageFixture(page));
  await page.getByLabel("Output format").selectOption("image/jpeg");
  await page.getByRole("button", { name: "Convert image" }).click();
  const file = await download(page);
  expect(file.name).toBe("photo-converted.jpg");
  expect(Array.from(file.bytes.subarray(0, 3))).toEqual([255, 216, 255]);
  await expect(page.locator(".result img")).toHaveJSProperty("naturalWidth", 480);
  await expect(page.locator(".result img")).toHaveJSProperty("naturalHeight", 320);
});

test("removes a JPEG comment and XMP packet while preserving format", async ({ page }) => {
  await page.goto("/tools/remove-image-metadata/");
  const original = await page.evaluate(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 60;
    canvas.height = 40;
    return canvas.toDataURL("image/jpeg").split(",")[1];
  });
  function jpegSegment(marker: number, payload: string) {
    const body = Buffer.from(payload);
    const header = Buffer.from([0xff, marker, 0, 0]);
    header.writeUInt16BE(body.length + 2, 2);
    return Buffer.concat([header, body]);
  }
  const jpeg = Buffer.from(original, "base64");
  const input = Buffer.concat([
    jpeg.subarray(0, 2),
    jpegSegment(0xfe, "private fixture comment"),
    jpegSegment(0xe1, "http://ns.adobe.com/xap/1.0/\0<x:xmpmeta>private XMP fixture</x:xmpmeta>"),
    jpeg.subarray(2),
  ]);
  await page.getByLabel("Image file", { exact: true }).setInputFiles({ name: "tagged.jpg", mimeType: "image/jpeg", buffer: input });
  await page.getByRole("button", { name: "Remove metadata" }).click();
  const output = await download(page);
  expect(output.name).toBe("tagged-clean.jpg");
  expect(Array.from(output.bytes.subarray(0, 3))).toEqual([255, 216, 255]);
  expect(output.bytes.includes("private fixture comment")).toBe(false);
  expect(output.bytes.includes("http://ns.adobe.com/xap/1.0/")).toBe(false);
  await expect(page.locator(".result img")).toHaveJSProperty("naturalWidth", 60);
});

test("crops and rotates the intended pixels clockwise", async ({ page }) => {
  await page.goto("/tools/crop-rotate-image/");
  const original = await page.evaluate(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 80;
    canvas.height = 40;
    const context = canvas.getContext("2d")!;
    context.fillStyle = "#ff0000";
    context.fillRect(0, 0, 80, 40);
    context.fillStyle = "#00ff00";
    context.fillRect(20, 0, 30, 20);
    context.fillStyle = "#0000ff";
    context.fillRect(20, 20, 30, 20);
    return canvas.toDataURL("image/png").split(",")[1];
  });
  await page.getByLabel("Image files", { exact: true }).setInputFiles({ name: "colors.png", mimeType: "image/png", buffer: Buffer.from(original, "base64") });
  await page.getByRole("button", { name: "Crop", exact: true }).click();
  const crop = page.getByRole("dialog", { name: "Crop image" });
  await expect(crop.getByLabel("Crop width (px)")).toHaveValue("80");
  await crop.getByLabel("Left (px)").fill("20");
  await crop.getByLabel("Crop width (px)").fill("30");
  await crop.getByRole("button", { name: "Apply crop" }).click();
  await expect(crop).toBeHidden();
  await page.getByRole("button", { name: "Rotate clockwise" }).click();
  await page.getByRole("button", { name: "Export image" }).click();
  const file = await download(page);
  expect(file.bytes.readUInt32BE(16)).toBe(40);
  expect(file.bytes.readUInt32BE(20)).toBe(30);
  const image = page.locator(".result img");
  await expect(image).toHaveJSProperty("naturalWidth", 40);
  const colors = await image.evaluate((node: HTMLImageElement) => {
    const canvas = document.createElement("canvas");
    canvas.width = node.naturalWidth;
    canvas.height = node.naturalHeight;
    const context = canvas.getContext("2d")!;
    context.drawImage(node, 0, 0);
    return [5, 35].map((x) => Array.from(context.getImageData(x, 5, 1, 1).data));
  });
  expect(colors).toEqual([[0, 0, 255, 255], [0, 255, 0, 255]]);
});

test("opens a responsive crop editor and exports a cropped percentage resize", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/tools/resize-image/");
  await page.getByLabel("Image files", { exact: true }).setInputFiles(await imageFixture(page));
  await page.getByRole("button", { name: "Crop", exact: true }).click();
  const crop = page.getByRole("dialog", { name: "Crop image" });
  await expect(crop).toBeVisible();
  await crop.getByLabel("Aspect ratio").selectOption({ label: "Square · 1:1" });
  await expect(crop.getByLabel("Crop width (px)")).toHaveValue("320");
  await page.keyboard.press("Escape");
  await expect(crop).toBeHidden();
  await expect(page.getByRole("button", { name: "Crop", exact: true })).toBeFocused();
  await page.getByRole("button", { name: "Crop", exact: true }).click();
  await expect(crop.getByLabel("Crop width (px)")).toHaveValue("480");
  await crop.getByLabel("Aspect ratio").selectOption({ label: "Square · 1:1" });
  await crop.getByRole("button", { name: "Apply crop" }).click();
  await page.getByRole("button", { name: "Percentage", exact: true }).click();
  await page.getByLabel("Scale (%)").fill("50");
  await expect(page.locator(".studio-output-measurement")).toContainText("160 × 160");
  await page.getByRole("button", { name: "Resize image" }).click();
  const file = await download(page);
  expect(file.name).toBe("photo-resized.png");
  expect([file.bytes.readUInt32BE(16), file.bytes.readUInt32BE(20)]).toEqual([160, 160]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test("resizes to a social preset and supports pointer resizing of the crop frame", async ({ page }) => {
  await page.goto("/tools/resize-image/");
  await page.getByLabel("Image files", { exact: true }).setInputFiles(await imageFixture(page));
  await page.getByRole("button", { name: "Crop", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Crop image" });
  const handle = dialog.locator(".handle-se");
  await handle.scrollIntoViewIfNeeded();
  const box = (await handle.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2 - 3, box.y + box.height / 2 - 3);
  await page.mouse.down();
  await page.mouse.move(box.x - 70, box.y - 55, { steps: 4 });
  await page.mouse.up();
  const width = Number(await dialog.getByLabel("Crop width (px)").inputValue());
  expect(width).toBeGreaterThan(0);
  expect(width).toBeLessThan(480);
  await dialog.getByRole("button", { name: "Apply crop" }).click();
  await page.getByRole("button", { name: "Social presets", exact: true }).click();
  await page.getByLabel("Social preset").selectOption("video");
  await expect(page.locator(".studio-output-measurement")).toContainText("1280 × 720");
  await page.getByRole("button", { name: "Resize image" }).click();
  const file = await download(page);
  expect([file.bytes.readUInt32BE(16), file.bytes.readUInt32BE(20)]).toEqual([1280, 720]);
});

test("keeps each image's edits and exports them as separate files in a ZIP", async ({ page }) => {
  await page.goto("/tools/resize-image/");
  const original = await imageFixture(page, "first.png");
  const input = page.getByLabel("Image files", { exact: true });
  await input.setInputFiles([original, { ...original, name: "second.png" }]);
  await expect(page.getByLabel("Width (px)")).toHaveValue("480");
  await page.getByLabel("Width (px)").fill("120");
  await page.getByRole("button", { name: "Edit second.png" }).click();
  await page.getByRole("button", { name: "Percentage", exact: true }).click();
  await page.getByLabel("Scale (%)").fill("50");
  await page.getByRole("button", { name: "Rotate clockwise" }).click();
  await expect(page.locator(".studio-output-measurement")).toContainText("160 × 240");
  await page.getByRole("button", { name: "Edit first.png" }).click();
  await expect(page.getByLabel("Width (px)")).toHaveValue("120");
  await page.getByRole("button", { name: "Export all as ZIP" }).click();
  const zip = await download(page);
  expect(zip.name).toBe("fileveya-images.zip");
  const decoded = unzipSync(zip.bytes);
  const dimensions = Object.values(decoded).map((image) => {
    const png = Buffer.from(image);
    return [png.readUInt32BE(16), png.readUInt32BE(20)];
  });
  expect(dimensions).toEqual([[120, 80], [160, 240]]);
});

test("creates a PDF with one image per page in the selected order", async ({ page }) => {
  await page.goto("/tools/images-to-pdf/");
  const images = await page.evaluate(() => [[120, 60], [40, 160]].map(([width, height]) => {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d")!;
    context.fillStyle = "#f0a539";
    context.fillRect(0, 0, width, height);
    return canvas.toDataURL("image/png").split(",")[1];
  }));
  await page.getByLabel("Image files", { exact: true }).setInputFiles(
    images.map((bytes, index) => ({ name: `image-${index + 1}.png`, mimeType: "image/png", buffer: Buffer.from(bytes, "base64") })),
  );
  await page.getByRole("button", { name: "Move image-2.png up" }).click();
  await page.getByLabel("Page size").selectOption("image");
  await page.getByRole("button", { name: "Create PDF" }).click();
  const file = await download(page);
  expect(file.name).toBe("images.pdf");
  const output = await PDFDocument.load(file.bytes);
  expect(output.getPages().map((item) => item.getSize())).toEqual([{ width: 30, height: 120 }, { width: 90, height: 45 }]);
});

test("extracts a page range after correcting invalid input", async ({ page }) => {
  await page.goto("/tools/extract-pdf/");
  await page.getByLabel("PDF file", { exact: true }).setInputFiles(await makePdf("packet.pdf", [110, 220, 330, 440]));
  const selection = page.getByLabel("Pages to extract");
  await selection.fill("2, 4-5");
  await page.getByRole("button", { name: "Extract pages" }).click();
  await expect(page.getByRole("main").getByRole("alert")).toContainText("between 1 and 4");
  await selection.fill("4, 1-2");
  await page.getByRole("button", { name: "Extract pages" }).click();
  const file = await download(page);
  const result = await PDFDocument.load(file.bytes);
  expect(result.getPages().map((item) => item.getWidth())).toEqual([440, 110, 220]);
});

test("splits custom ranges into a ZIP with separate PDFs", async ({ page }) => {
  await page.goto("/tools/split-pdf/");
  await page.getByLabel("PDF file", { exact: true }).setInputFiles(await makePdf("packet.pdf", [110, 220, 330]));
  await page.getByLabel("Split by").selectOption("ranges");
  await page.getByLabel("Page ranges").fill("2-3, 1");
  await page.getByRole("button", { name: "Split PDF" }).click();
  const file = await download(page);
  expect(file.name).toBe("packet-split.zip");
  const entries = unzipSync(file.bytes);
  expect(Object.keys(entries)).toEqual(["part-1.pdf", "part-2.pdf"]);
  const first = await PDFDocument.load(entries["part-1.pdf"]);
  const second = await PDFDocument.load(entries["part-2.pdf"]);
  expect(first.getPages().map((item) => item.getWidth())).toEqual([220, 330]);
  expect(second.getPages().map((item) => item.getWidth())).toEqual([110]);
});

test("shows page previews and saves the reordered PDF on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/tools/reorder-pdf/");
  await page.getByLabel("PDF file", { exact: true }).setInputFiles(await makePdf("packet.pdf", [110, 220, 330]));
  await expect(page.getByRole("link", { name: /Preview page 3/ })).toHaveAttribute("href", /^blob:.*#page=3$/);
  await page.getByRole("button", { name: "Move page 2 up" }).click();
  await expect(page.getByLabel("Page sequence")).toHaveValue("2, 1, 3");
  await page.getByRole("button", { name: "Save reordered PDF" }).click();
  const file = await download(page);
  const result = await PDFDocument.load(file.bytes);
  expect(result.getPages().map((item) => item.getWidth())).toEqual([220, 110, 330]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});
