export const tools = {
  "merge-pdf": {
    name: "Merge PDFs",
    category: "PDF",
    tone: "violet",
    description: "Merge several PDF files into one document. Preview the originals, arrange them in the right order, and download the combined PDF directly from your browser.",
    action: "Merge PDFs",
  },
  "split-pdf": {
    name: "Split PDF",
    category: "PDF",
    tone: "green",
    description: "Split a PDF into one file per page, groups of equal length, or custom page ranges. Download the separate PDF documents together in a ZIP.",
    action: "Split PDF",
  },
  "extract-pdf": {
    name: "Extract PDF Pages",
    category: "PDF",
    tone: "violet",
    description: "Extract individual pages and page ranges from a PDF. Keep the pages you need in the order you enter, then save them together as a new PDF.",
    action: "Extract pages",
  },
  "reorder-pdf": {
    name: "Reorder PDF Pages",
    category: "PDF",
    tone: "blue",
    description: "Rearrange pages inside a PDF with preview links and move arrows. You can also type the full page sequence and save the reordered document.",
    action: "Save reordered PDF",
  },
  "images-to-pdf": {
    name: "Images to PDF",
    category: "PDF",
    tone: "blue",
    description: "Convert JPEG, PNG, or WebP images into one PDF with an image on each page. Arrange them and choose A4, US Letter, or pages fitted to the images.",
    action: "Create PDF",
  },
  "compress-image": {
    name: "Compress Image",
    category: "Image",
    tone: "blue",
    description: "Reduce the size of a JPEG, PNG, or WebP image. Export as JPEG or WebP with adjustable quality and compare file sizes before downloading.",
    action: "Compress image",
  },
  "resize-image": {
    name: "Resize Image",
    category: "Image",
    tone: "green",
    description: "Resize PNG, JPEG, and WebP images by pixels, percentage, or social presets. Preview crops and rotations, then export with an optional file size limit.",
    action: "Resize image",
  },
  "convert-image": {
    name: "Convert Image",
    category: "Image",
    tone: "violet",
    description: "Convert an image between PNG, JPEG, and WebP while keeping its pixel dimensions. Set the output quality when exporting to JPEG or WebP.",
    action: "Convert image",
  },
  "crop-rotate-image": {
    name: "Crop & Rotate Image",
    category: "Image",
    tone: "blue",
    description: "Crop a JPEG, PNG, or WebP image with a visual frame, aspect-ratio presets, or exact pixel coordinates. Rotate by 90° and preview the result.",
    action: "Apply crop and rotation",
  },
  "remove-image-metadata": {
    name: "Remove Image Metadata",
    category: "Image",
    tone: "green",
    description: "Remove source metadata, including GPS coordinates, camera details, and comments, from a JPEG, PNG, or WebP image before you share it.",
    action: "Remove metadata",
  },
} as const;

export type ToolId = keyof typeof tools;
export const toolIds = Object.keys(tools) as ToolId[];
export const toolHref = (id: ToolId) => `/tools/${id}/`;

export function isToolId(id: string): id is ToolId {
  return Object.hasOwn(tools, id);
}
