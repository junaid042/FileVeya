export const tools = {
  "merge-pdf": {
    name: "Merge PDFs",
    category: "PDF",
    tone: "violet",
    description: "Merge several PDF files into one document. Preview the originals, arrange them in the right order, and download the combined PDF directly from your browser.",
    guide: {
      title: "How to merge PDF files",
      steps: [
        "Choose or drop two or more PDFs. The files can total up to 150 MB.",
        "Use the arrows to adjust the merge order. Select the preview icon beside a file to check its pages.",
        "Select Merge PDFs, then download the combined document.",
      ],
    },
    action: "Merge PDFs",
  },
  "split-pdf": {
    name: "Split PDF",
    category: "PDF",
    tone: "green",
    description: "Split a PDF into one file per page, groups of equal length, or custom page ranges. Download the separate PDF documents together in a ZIP.",
    guide: {
      title: "How to split a PDF into separate files",
      steps: [
        "Choose the PDF you want to split.",
        "To make one file per page, set Pages per PDF to 1. To group specific pages, choose Custom ranges and enter ranges such as 1-3, 4-6.",
        "Select Split PDF and download the ZIP archive. Each part is a separate PDF.",
      ],
    },
    action: "Split PDF",
  },
  "extract-pdf": {
    name: "Extract PDF Pages",
    category: "PDF",
    tone: "violet",
    description: "Extract individual pages and page ranges from a PDF. Keep the pages you need in the order you enter, then save them together as a new PDF.",
    guide: {
      title: "How to extract pages from a PDF",
      steps: [
        "Choose a PDF and open its preview if you need to check the page numbers.",
        "Enter page numbers and ascending ranges separated by commas, such as 2, 4-6, 1. The first entry becomes the first page in the output.",
        "Select Extract pages and download the new document.",
      ],
    },
    action: "Extract pages",
  },
  "reorder-pdf": {
    name: "Reorder PDF Pages",
    category: "PDF",
    tone: "blue",
    description: "Rearrange pages inside a PDF with preview links and move arrows. You can also type the full page sequence and save the reordered document.",
    guide: {
      title: "How to reorder pages in a PDF",
      steps: [
        "Open a PDF and wait for its page list. Select a page link to preview it.",
        "Move pages with the arrow buttons or enter a new sequence, such as 3, 1-2, 4. Include every page exactly once.",
        "Select Save reordered PDF and download the updated file.",
      ],
    },
    action: "Save reordered PDF",
  },
  "images-to-pdf": {
    name: "Images to PDF",
    category: "PDF",
    tone: "blue",
    description: "Convert JPEG, PNG, or WebP images into one PDF with an image on each page. Arrange them and choose A4, US Letter, or pages fitted to the images.",
    guide: {
      title: "How to convert images to a PDF",
      steps: [
        "Choose one or more JPEG, PNG, or WebP images.",
        "Reorder the images and select a page size. For A4 or US Letter, you can choose page orientation.",
        "Select Create PDF, then download the document.",
      ],
    },
    action: "Create PDF",
  },
  "compress-image": {
    name: "Compress Image",
    category: "Image",
    tone: "blue",
    description: "Reduce the size of a JPEG, PNG, or WebP image. Export as JPEG or WebP with adjustable quality and compare file sizes before downloading.",
    guide: {
      title: "How to compress an image",
      steps: [
        "Choose a JPEG, PNG, or WebP image and select JPEG or WebP for the output.",
        "Set the quality and select Compress image. Lower quality can reduce file size.",
        "Compare the displayed file sizes and download the result. If you need a specific limit, use the Resize Image tool.",
      ],
    },
    action: "Compress image",
  },
  "resize-image": {
    name: "Resize Image",
    category: "Image",
    tone: "green",
    description: "Resize PNG, JPEG, and WebP images by pixels, percentage, or social presets. Preview crops and rotations, then export with an optional file size limit.",
    guide: {
      title: "How to resize an image by pixels or percentage",
      steps: [
        "Choose one or more images and select a thumbnail to edit it.",
        "Set pixel dimensions, a percentage, or a social preset. Use Crop or Rotate to adjust the preview before exporting.",
        "Choose the output format and an optional maximum file size. Select Resize image for one file or Export all as ZIP for a batch.",
      ],
    },
    action: "Resize image",
  },
  "convert-image": {
    name: "Convert Image",
    category: "Image",
    tone: "violet",
    description: "Convert an image between PNG, JPEG, and WebP while keeping its pixel dimensions. Set the output quality when exporting to JPEG or WebP.",
    guide: {
      title: "How to convert PNG, JPEG, and WebP images",
      steps: [
        "Choose the image you want to convert and select a new output format.",
        "Adjust quality when saving as JPEG or WebP. JPEG fills transparent areas with white.",
        "Select Convert image and download the file in the new format.",
      ],
    },
    action: "Convert image",
  },
  "crop-rotate-image": {
    name: "Crop & Rotate Image",
    category: "Image",
    tone: "blue",
    description: "Crop a JPEG, PNG, or WebP image with a visual frame, aspect-ratio presets, or exact pixel coordinates. Rotate by 90° and preview the result.",
    guide: {
      title: "How to crop and rotate an image",
      steps: [
        "Choose an image and select Crop in the preview toolbar.",
        "Drag the crop handles or enter exact dimensions and position. Select Apply crop, then use Rotate clockwise if needed.",
        "Choose your output format and select Export image to download the edited file.",
      ],
    },
    action: "Apply crop and rotation",
  },
  "remove-image-metadata": {
    name: "Remove Image Metadata",
    category: "Image",
    tone: "green",
    description: "Remove source metadata, including GPS coordinates, camera details, and comments, from a JPEG, PNG, or WebP image before you share it.",
    guide: {
      title: "How to remove metadata from a photo",
      steps: [
        "Choose a JPEG, PNG, or WebP image that you want to share.",
        "Select Remove metadata. FileVeya re-encodes the image in its original format while keeping its displayed orientation.",
        "Download the cleaned image. Re-encoding can change the file size or quality.",
      ],
    },
    action: "Remove metadata",
  },
} as const;

export type ToolId = keyof typeof tools;
export const toolIds = Object.keys(tools) as ToolId[];
export const toolHref = (id: ToolId) => `/tools/${id}/`;

export function isToolId(id: string): id is ToolId {
  return Object.hasOwn(tools, id);
}
