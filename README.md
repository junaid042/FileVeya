# FileVeya

FileVeya is a free, open-source set of PDF and image tools that processes files in the browser.

| Tool | What it does |
| --- | --- |
| Merge PDFs | Combines two or more PDFs in the selected order. Preview each source PDF in the browser’s PDF viewer and use the arrows to change the order. |
| Split PDF | Splits a PDF by pages per file or custom page ranges. Downloads the resulting PDFs together in a ZIP. |
| Extract PDF Pages | Copies selected pages and ranges into a new PDF in the order entered. |
| Reorder PDF Pages | Shows a preview link for each page. Move pages with the arrows or enter a complete page sequence. |
| Images to PDF | Creates a PDF with one JPEG, PNG, or WebP image per page. Choose A4, US Letter, or a page sized to each image. |
| Compress Image | Re-encodes one PNG, JPEG, or WebP as JPEG or WebP at the selected quality. The result shows the actual change in file size. |
| Resize Image | Resizes by pixels, percentage, or social presets. Includes a live preview, crop and rotation controls, and an optional export size limit. |
| Convert Image | Converts between PNG, JPEG, and WebP while retaining the displayed dimensions. |
| Crop & Rotate Image | Opens a crop editor with draggable handles, aspect-ratio presets, and exact coordinates. Rotates in 90-degree steps. |
| Remove Image Metadata | Re-encodes the displayed image in its original format to remove source GPS, camera data, and comments. |

## Run locally

Use Node.js 22 or later.

```sh
npm ci
npm run dev
```

Open `http://localhost:3000`.

### Hydration warnings on localhost

If React reports extra attributes such as `bis_skin_checked`, `bis_register`, or `cz-shortcut-listen`, open the same URL in a browser profile with extensions disabled. A private window also works if those extensions are disabled there. If the warning disappears, restrict the responsible extension’s access to localhost and reload. ColorZilla adds `cz-shortcut-listen`. See the [Next.js hydration guide](https://nextjs.org/docs/messages/react-hydration-error).

## Verify and deploy

```sh
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

Playwright serves the production export on port 4173. Use `npm run preview` to serve that same export locally. Deploy the contents of `out/` to a static host that serves directory indexes and the bundled `_next/` assets at their original paths. The current configuration expects deployment at the domain root.

### Search and production hosting

The canonical production origin is `https://fileveya.addinexpert.com`. The build generates `sitemap.xml` and `robots.txt` from the public page configuration, tool catalog, and guide registry. Netlify publishes `out/` and reads its generated `_redirects` file. Keep Pretty URLs enabled for trailing-slash normalization. For another static host, configure equivalent HTTPS, alias, and `index.html` redirects and serve `404.html` with HTTP 404. [Netlify redirect options](https://docs.netlify.com/manage/routing/redirects/redirect-options/)

For Google Search Console, add a URL-prefix property for the canonical origin and choose **HTML tag** verification. Set `GOOGLE_SITE_VERIFICATION` in the Netlify build environment to the value of the tag’s `content` attribute. Deploy, complete verification in Search Console, and submit `sitemap.xml`. Domain properties use DNS verification. [Search Console ownership verification](https://support.google.com/webmasters/answer/9008080)

Run `npx playwright test tests/e2e/seo.spec.ts` after building to check the exported HTML, crawl files, internal links, status codes, and generated redirect rules. See the [SEO audit](docs/seo-audit.md) for the production baseline and post-deploy checks.

## Implementation plan and status

1. Create a static Next.js app with Tailwind, shadcn/ui button styles, and a shared light and dark theme.
2. Build the tool catalog, responsive homepage, navigation, and statically generated tool pages with individual titles and descriptions.
3. Build the initial PDF merge, image compression, and image resizing tools around the shared workspace and workers.
4. Add PDF splitting, extraction and page reordering, images to PDF, image conversion, crop and rotation, and metadata removal.
5. Verify real outputs, malformed input, mobile layout, theme persistence, and local processing on the exported site.

## Architecture

- `src/app` contains the static routes. `src/lib/seo.ts` defines the canonical origin and page metadata. `src/tools/catalog.ts` provides the registry for the homepage, tool directory, and tool URLs.
- The public site includes `/privacy/`, `/about/`, and a `/guides/` library. Guide content and its tool links live in `src/lib/guides.ts`. Each guide is built as a separate static page.
- `src/components/workbench.tsx` manages selected files, previews, job progress, cancellation, and result downloads. `src/tools/workspaces.tsx` pairs each tool with its settings and worker.
- The PDF workers lazy-load `pdf-lib`. The split tool also loads `fflate` to package PDFs into a ZIP. Image workers use `OffscreenCanvas` for raster operations and browser-native encoding. Progress and errors share a typed message format.
- To add a tool, register it in the catalog, add its icon, metadata, and instructions in `src/tools/guide-content.ts`, then connect its worker and settings. The static route, directory, sitemap, and Netlify redirects pick up the catalog entry.

File objects and results stay in memory for the active workspace. Preview and download URLs are revoked when replaced or unmounted. A worker is terminated after completion or cancellation. The theme preference uses local storage. There is no server processing, telemetry, account system, or persistent file storage. The native browser encoders cover this milestone without additional WebAssembly codecs.

## Limits

Use a current browser with Web Workers, `createImageBitmap`, and `OffscreenCanvas` support. PDF preview uses the browser’s PDF viewer. PDF input is limited to 150 MB per job. Image input is limited to 50 MB per job, 40 megapixels per image, and 16,384 pixels per side. Splitting supports up to 500 output PDFs and 300 MB of output PDF data. Images to PDF limits encoded raster data to 180 MB and caps images on A4 or US Letter pages at 300 DPI. Available device memory can impose lower limits.

Encrypted PDFs require unlocked copies. Merge, split, and extract copy pages into new documents, so bookmarks and interactive forms may be omitted or lose functionality. Reordering retains the original page references and document structure, but saving an edited PDF can invalidate digital signatures.

The resize and crop workspaces accept up to 20 images within the 50 MB input limit. Choose each thumbnail to edit it individually, then export one image or all images in a ZIP. Batch downloads are limited to 180 MB of encoded image data.

The optional export limit uses 1,024 bytes per KB and 1,024 KB per MB. It tests quality where supported and may reduce the requested dimensions to fit. JPEG output fills transparent areas with white. Image tools operate on a still frame. The browser’s encoder can add its own technical tags even after source metadata is removed. Re-encoding can also change quality or increase file size.

## License

[MIT](LICENSE)
