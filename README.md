# FileVeya

FileVeya is a free, open-source set of PDF and image tools that processes files in the browser.

| Tool | What it does |
| --- | --- |
| Merge PDFs | Combines two or more PDFs in the selected order. Preview each source PDF in the browser’s PDF viewer and use the arrows to change the order. |
| Compress Image | Re-encodes one PNG, JPEG, or WebP as JPEG or WebP at the selected quality. The result shows the actual change in file size. |
| Resize Image | Resizes to exact pixel dimensions with optional aspect ratio locking, or fits an image under a maximum file size in JPEG, WebP, or PNG. |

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

## Implementation plan and status

1. Create a static Next.js app with Tailwind, shadcn/ui button styles, and a shared light and dark theme.
2. Build the tool catalog, responsive homepage, navigation, and statically generated tool pages with individual titles and descriptions.
3. Build PDF merge, image compression, and image resizing around a shared file workspace and independent processing workers.
4. Verify real outputs, malformed input, mobile layout, theme persistence, and local processing on the exported site.

The remaining feature backlog covers splitting, extracting and reordering PDF pages, images to PDF, and dedicated image conversion, cropping, rotation, and metadata removal.

## Architecture

- `src/app` contains static routes and page metadata. `src/tools/catalog.ts` provides the registry for homepage cards and tool URLs.
- `src/components/workbench.tsx` manages selected files, previews, job progress, cancellation, and result downloads. Image settings live with the image processor in `src/tools/image`.
- `src/tools/merge-pdf` reads PDFs sequentially in a worker and lazy-loads `pdf-lib` on the first merge. `src/tools/image` draws and encodes with a worker-side `OffscreenCanvas`. Progress and errors share a typed message format.
- To add a tool, register its metadata, implement its settings and processing module, and connect its worker in the workbench. The static route and homepage card are generated from the registry.

File objects and results stay in memory for the active workspace. Preview and download URLs are revoked when replaced or unmounted. A worker is terminated after completion or cancellation. The theme preference uses local storage. There is no server processing, telemetry, account system, or persistent file storage. The native browser encoders cover this milestone without additional WebAssembly codecs.

## Limits

Use a current browser with Web Workers, `createImageBitmap`, and `OffscreenCanvas` support. PDF preview uses the browser’s PDF viewer. The merge limit is 150 MB total and the image limit is 50 MB input, 40 megapixels, and 16,384 pixels per side. Available device memory can impose lower limits. Encrypted PDFs require unlocked copies. The merger copies pages. Bookmarks, interactive forms, digital signatures, and other document-level features may lose functionality or be omitted.

Target-size mode treats the entered kilobytes as 1,024 bytes each. It tests quality where supported and reduces dimensions as needed. JPEG output fills transparent areas with white. Image encoders vary by browser and a re-encoded image can exceed the original file size.

## License

[MIT](LICENSE)
