import { readFile, writeFile } from "node:fs/promises";

const exportDirectory = new URL("../out/", import.meta.url);
const sitemap = await readFile(new URL("sitemap.xml", exportDirectory), "utf8");
const pages = Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), ([, location]) => new URL(location));
const home = pages.find((page) => page.pathname === "/");
if (!home || pages.some(({ origin, pathname }) => origin !== home.origin || !pathname.endsWith("/"))) {
  throw new Error("Expected a sitemap of trailing-slash URLs on one canonical origin.");
}

const rules = pages.map(({ pathname, href }) => `${pathname}index.html ${href} 301!`);
rules.push(`https://fileveya.netlify.app/* ${home.origin}/:splat 301!`);
await writeFile(new URL("_redirects", exportDirectory), rules.join("\n") + "\n");
