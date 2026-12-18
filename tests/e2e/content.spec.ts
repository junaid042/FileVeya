import { expect, test } from "@playwright/test";

const publicPages = [
  { path: "/privacy/", title: "Privacy", heading: "Files and downloads" },
  { path: "/about/", title: "About FileVeya", metaTitle: "About | FileVeya", heading: "Open source under the MIT license" },
  { path: "/guides/", title: "PDF and Image Guides", heading: "How to merge, split, and reorder PDF pages" },
  { path: "/guides/resize-images/", title: "How to resize an image by pixels or file size", heading: "Set the pixel dimensions" },
  { path: "/guides/organize-pdf-pages/", title: "How to merge, split, and reorder PDF pages", heading: "Rearrange one document" },
  { path: "/guides/remove-photo-metadata/", title: "How to remove photo metadata before sharing", heading: "Export a cleaned copy" },
];

test("exports the public pages with distinct metadata and readable content", async ({ request, page }) => {
  const descriptions = new Set<string>();
  for (const { path, title, metaTitle = `${title} | FileVeya`, heading } of publicPages) {
    const response = await request.get(path);
    expect(response.ok(), path).toBe(true);
    const metadata = await page.evaluate((html) => {
      const document = new DOMParser().parseFromString(html, "text/html");
      return {
        title: document.title,
        description: document.querySelector<HTMLMetaElement>('meta[name="description"]')?.content ?? "",
        h1: document.querySelector("main h1")?.textContent,
        headings: Array.from(document.querySelectorAll("main h2"), (node) => node.textContent),
      };
    }, await response.text());
    expect(metadata.title).toBe(metaTitle);
    expect(metadata.h1).toBe(title);
    expect(metadata.headings).toContain(heading);
    expect(metadata.description).toBeTruthy();
    descriptions.add(metadata.description);
  }
  expect(descriptions.size).toBe(publicPages.length);
});

test("connects Privacy, About, Guides, and the tool workspace on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Main navigation" });
  await nav.getByRole("link", { name: "Privacy", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Privacy" })).toBeVisible();
  await expect(nav.getByRole("link", { name: "Privacy", exact: true })).toHaveAttribute("aria-current", "page");
  const main = page.getByRole("main");
  const index = main.getByRole("navigation", { name: "On this page" });
  await index.getByRole("link", { name: "Browser preferences" }).click();
  await expect(page).toHaveURL(/\/privacy\/#privacy-preferences$/);
  await main.getByRole("link", { name: "About FileVeya" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "About FileVeya" })).toBeVisible();
  await expect(main.getByRole("link", { name: "View source on GitHub" })).toHaveAttribute("href", "https://github.com/junaid042/FileVeya");
  await main.getByRole("link", { name: "PDF and image guides" }).click();
  await main.getByRole("link", { name: /How to resize an image by pixels or file size/ }).click();
  await expect(page.getByRole("heading", { level: 2, name: "Fit a file-size limit" })).toBeVisible();
  await index.getByRole("link", { name: "Fit a file-size limit" }).click();
  await expect(page).toHaveURL(/\/guides\/resize-images\/#fit-file-size-limit$/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  await main.getByRole("link", { name: "Open Resize Image" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Resize Image" })).toBeVisible();
  await expect(main.getByRole("link", { name: "How to resize an image by pixels or file size" })).toBeVisible();
});
