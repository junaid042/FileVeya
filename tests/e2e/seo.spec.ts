import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import { guideHref, guideIds } from "../../src/lib/guides";
import { toolHref, toolIds } from "../../src/tools/catalog";

const production = "https://fileveya.addinexpert.com";
const expectedPaths = ["/", "/tools/", "/guides/", "/about/", "/privacy/", ...toolIds.map(toolHref), ...guideIds.map(guideHref)];
const socialImagePath = "/og/fileveya.png";

type BreadcrumbItem = { "@type": string; position: number; name: string; item: string };
type Schema = {
  "@context": string;
  "@type": string;
  name?: string;
  url?: string;
  itemListElement?: BreadcrumbItem[];
};

test("exports crawlable HTML, unique metadata, structured data, and working internal links", async ({ request, page }) => {
  const sitemap = await request.get("/sitemap.xml", { maxRedirects: 0 });
  expect(sitemap.status()).toBe(200);
  expect(sitemap.headers()["content-type"]).toMatch(/xml/);
  const urls = await page.evaluate((xml) => {
    const document = new DOMParser().parseFromString(xml, "application/xml");
    return Array.from(document.querySelectorAll("urlset > url > loc"), (entry) => entry.textContent);
  }, await sitemap.text());
  expect(urls.sort()).toEqual(expectedPaths.map((path) => production + path).sort());

  const responses = await Promise.all(expectedPaths.map(async (path) => {
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.status(), path).toBe(200);
    expect(response.headers()["content-type"], path).toMatch(/text\/html/);
    expect(response.headers()["x-robots-tag"] ?? "", path).not.toMatch(/noindex/i);
    return { path, html: await response.text() };
  }));
  const pages = await page.evaluate((responses) => responses.map(({ path, html }) => {
    const document = new DOMParser().parseFromString(html, "text/html");
    const meta = (name: string) => Array.from(document.querySelectorAll<HTMLMetaElement>(`meta[name="${name}"], meta[property="${name}"]`), (tag) => tag.content);
    const breadcrumbItems = Array.from(document.querySelectorAll('nav[aria-label="Breadcrumb"] li'), (item) => ({
      name: item.textContent?.trim(),
      href: item.querySelector("a")?.getAttribute("href"),
      current: item.querySelector('[aria-current="page"]') !== null,
    }));
    return {
      path,
      titles: Array.from(document.querySelectorAll("title"), (title) => title.textContent?.trim()),
      descriptions: meta("description"),
      canonical: Array.from(document.querySelectorAll('link[rel="canonical"]'), (link) => link.getAttribute("href")),
      robots: [...meta("robots"), ...meta("googlebot")],
      graph: {
        title: meta("og:title"),
        description: meta("og:description"),
        url: meta("og:url"),
        image: meta("og:image"),
        type: meta("og:type"),
      },
      h1: Array.from(document.querySelectorAll("main h1"), (heading) => heading.textContent?.trim()),
      steps: document.querySelectorAll(".tool-guide ol li").length,
      example: document.querySelector("#tool-example-heading")?.textContent?.trim(),
      jsonLd: Array.from(document.querySelectorAll('script[type="application/ld+json"]'), (script): Schema => JSON.parse(script.textContent ?? "")),
      breadcrumbItems,
      ids: Array.from(document.querySelectorAll("[id]"), (element) => element.id),
      links: Array.from(document.querySelectorAll("a[href]"), (link) => ({
        href: link.getAttribute("href") ?? "",
        label: [link.getAttribute("aria-label"), link.textContent, ...Array.from(link.querySelectorAll("img[alt]"), (image) => image.getAttribute("alt"))].join(" ").trim(),
      })),
    };
  }), responses);

  const pagesByPath = new Map(pages.map((entry) => [entry.path, entry]));
  const titles = new Set<string>();
  const descriptions = new Set<string>();
  const examples = new Set<string>();
  const edges = new Map<string, Set<string>>();

  for (const entry of pages) {
    const { path } = entry;
    expect(entry.titles, path).toEqual([expect.stringMatching(/\S/)]);
    expect(entry.descriptions, path).toEqual([expect.stringMatching(/\S/)]);
    expect(titles.has(entry.titles[0]!), `Duplicate title at ${path}`).toBe(false);
    expect(descriptions.has(entry.descriptions[0]), `Duplicate description at ${path}`).toBe(false);
    titles.add(entry.titles[0]!);
    descriptions.add(entry.descriptions[0]);
    expect(entry.canonical, path).toEqual([production + path]);
    expect(entry.robots.join(" "), path).not.toMatch(/noindex|none/i);
    expect(entry.graph, path).toEqual({
      title: entry.titles,
      description: entry.descriptions,
      url: entry.canonical,
      image: [production + socialImagePath],
      type: [path.startsWith("/guides/") && path !== "/guides/" ? "article" : "website"],
    });
    expect(entry.h1, path).toEqual([expect.stringMatching(/\S/)]);

    if (toolIds.map(toolHref).includes(path)) {
      expect(entry.steps, path).toBeGreaterThanOrEqual(3);
      expect(entry.example, path).toMatch(/\S/);
      expect(examples.has(entry.example!), path).toBe(false);
      examples.add(entry.example!);
    }

    if (path === "/") {
      expect(entry.jsonLd).toContainEqual({ "@context": "https://schema.org", "@type": "WebSite", name: "FileVeya", url: production + "/", inLanguage: "en" });
    } else {
      expect(entry.breadcrumbItems.length, path).toBeGreaterThanOrEqual(2);
      expect(entry.breadcrumbItems.at(-1)?.current, path).toBe(true);
      expect(entry.jsonLd, path).toContainEqual({
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: entry.breadcrumbItems.map(({ name, href }, index) => ({
          "@type": "ListItem", name, position: index + 1, item: production + (href ?? path),
        })),
      });
    }

    const targets = new Set<string>();
    for (const { href, label } of entry.links) {
      const url = new URL(href, production + path);
      if (url.origin !== production) continue;
      expect(label, `Link label for ${path} → ${href}`).toBeTruthy();
      const destination = pagesByPath.get(url.pathname);
      expect(destination, `Broken or noncanonical link ${path} → ${href}`).toBeDefined();
      if (url.hash) expect(destination?.ids, `Missing fragment ${path} → ${href}`).toContain(decodeURIComponent(url.hash.slice(1)));
      targets.add(url.pathname);
    }
    edges.set(path, targets);
  }

  const reachable = new Set(["/"]);
  for (const path of reachable) for (const target of edges.get(path) ?? []) reachable.add(target);
  expect([...reachable].sort()).toEqual([...expectedPaths].sort());
});

test("serves robots, the social image, and genuine 404 responses", async ({ request }) => {
  const robots = await request.get("/robots.txt", { maxRedirects: 0 });
  expect(robots.status()).toBe(200);
  expect(await robots.text()).toBe(`User-Agent: *\nAllow: /\n\nSitemap: ${production}/sitemap.xml\n`);

  const image = await request.get(socialImagePath, { maxRedirects: 0 });
  expect(image.status()).toBe(200);
  expect(image.headers()["content-type"]).toContain("image/png");
  const png = await image.body();
  expect(png.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);

  for (const path of ["/missing-page/", "/tools/unknown-tool/", "/guides/unknown-guide/"]) {
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.status(), path).toBe(404);
    const html = await response.text();
    expect(html, path).toContain("Page not found");
    expect(html, path).toContain('name="robots" content="noindex"');
    expect(html, path).not.toContain('rel="canonical"');
  }
});

test("exports permanent Netlify redirects for duplicate URLs", async () => {
  const output = await readFile(new URL("../../out/_redirects", import.meta.url), "utf8");
  const rules = output.trim().split(/\r?\n/);
  expect(rules.pop()).toBe(`https://fileveya.netlify.app/* ${production}/:splat 301!`);
  expect(rules.sort()).toEqual(expectedPaths.map((path) => `${path}index.html ${production}${path} 301!`).sort());
});
