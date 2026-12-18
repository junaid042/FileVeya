export const tools = {
  "merge-pdf": {
    name: "Merge PDFs",
    category: "PDF",
    tone: "violet",
    description: "Combine multiple PDF files into a single document in the order you choose.",
    action: "Merge PDFs",
  },
  "split-pdf": {
    name: "Split PDF",
    category: "PDF",
    tone: "green",
    description: "Break a PDF into separate documents by page count or selected ranges.",
    action: "Split PDF",
  },
  "extract-pdf": {
    name: "Extract PDF Pages",
    category: "PDF",
    tone: "violet",
    description: "Save selected pages or page ranges from a PDF as a new document.",
    action: "Extract pages",
  },
  "reorder-pdf": {
    name: "Reorder PDF Pages",
    category: "PDF",
    tone: "blue",
    description: "Arrange the pages of a PDF in a new order and download the updated document.",
    action: "Save reordered PDF",
  },
  "images-to-pdf": {
    name: "Images to PDF",
    category: "PDF",
    tone: "blue",
    description: "Combine JPEG, PNG, and WebP images into a PDF with one image per page.",
    action: "Create PDF",
  },
  "compress-image": {
    name: "Compress Image",
    category: "Image",
    tone: "blue",
    description: "Reduce image file size with adjustable quality and modern output formats.",
    action: "Compress image",
  },
  "resize-image": {
    name: "Resize Image",
    category: "Image",
    tone: "green",
    description: "Resize by pixels, percentage, or social presets. Crop, rotate, and export directly from the workspace.",
    action: "Resize image",
  },
  "convert-image": {
    name: "Convert Image",
    category: "Image",
    tone: "violet",
    description: "Convert a PNG, JPEG, or WebP image to a different format at its original dimensions.",
    action: "Convert image",
  },
  "crop-rotate-image": {
    name: "Crop & Rotate Image",
    category: "Image",
    tone: "blue",
    description: "Crop an image to a selected area, rotate it in 90-degree steps, or do both.",
    action: "Apply crop and rotation",
  },
  "remove-image-metadata": {
    name: "Remove Image Metadata",
    category: "Image",
    tone: "green",
    description: "Remove original metadata such as camera details, GPS coordinates, and comments from a PNG, JPEG, or WebP image.",
    action: "Remove metadata",
  },
} as const;

export type ToolId = keyof typeof tools;
export const toolIds = Object.keys(tools) as ToolId[];
export const toolHref = (id: ToolId) => `/tools/${id}/`;

export function isToolId(id: string): id is ToolId {
  return Object.hasOwn(tools, id);
}
