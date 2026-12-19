import type { ToolId } from "./catalog";

type ToolGuideContent = {
  title: string;
  steps: readonly string[];
  heading: string;
  paragraphs: readonly string[];
  related: readonly ToolId[];
};

export const toolGuideContent: Record<ToolId, ToolGuideContent> = {
  "merge-pdf": {
    title: "How to merge PDF files",
    steps: [
      "Choose or drop two or more PDFs. The files can total up to 150 MB.",
      "Use the arrows to adjust the merge order. Select the preview icon beside a file to check its pages.",
      "Select Merge PDFs, then download the combined document.",
    ],
    heading: "Combine documents in reading order",
    paragraphs: [
      "Put a cover sheet first, followed by a report and its supporting receipts. The merger preserves the page order inside each source PDF and uses your file list to decide which document comes next.",
      "The merged file contains copies of the original pages. Bookmarks and interactive form behavior may be lost, so keep the source PDFs if you need those features.",
    ],
    related: ["reorder-pdf", "images-to-pdf"],
  },
  "split-pdf": {
    title: "How to split a PDF into separate files",
    steps: [
      "Choose the PDF you want to split.",
      "To make one file per page, set Pages per PDF to 1. To group specific pages, choose Custom ranges and enter ranges such as 1-3, 4-6.",
      "Select Split PDF and download the ZIP archive. Each part is a separate PDF.",
    ],
    heading: "Separate chapters or batches of pages",
    paragraphs: [
      "For a ten-page document, choosing four pages per PDF produces three files containing pages 1?4, 5?8, and 9?10. Use custom ranges when each chapter or invoice takes up a different number of pages.",
      "Open the downloaded ZIP to get the individual PDFs. A single split can create up to 500 output documents.",
    ],
    related: ["extract-pdf", "merge-pdf"],
  },
  "extract-pdf": {
    title: "How to extract pages from a PDF",
    steps: [
      "Choose a PDF and open its preview if you need to check the page numbers.",
      "Enter page numbers and ascending ranges separated by commas, such as 2, 4-6, 1. The first entry becomes the first page in the output.",
      "Select Extract pages and download the new document.",
    ],
    heading: "Save only the pages you need",
    paragraphs: [
      "To share a cover page and a results section from a longer report, enter 1, 7-9. This creates one four-page PDF. Page numbers refer to their position in the original file, including any cover pages that come before the printed page numbers.",
      "The source PDF stays intact. Use the extracted copy when a recipient only needs the selected pages.",
    ],
    related: ["split-pdf", "reorder-pdf"],
  },
  "reorder-pdf": {
    title: "How to reorder pages in a PDF",
    steps: [
      "Open a PDF and wait for its page list. Select a page link to preview it.",
      "Move pages with the arrow buttons or enter a new sequence, such as 3, 1-2, 4. Include every page exactly once.",
      "Select Save reordered PDF and download the updated file.",
    ],
    heading: "Fix pages scanned out of sequence",
    paragraphs: [
      "In a four-page scan where the cover ended up at the back, enter 4, 1-3 to put it first. For a single swap, move the page with the arrows and check the preview links before saving.",
      "The output keeps every page. Use the extraction tool if you also need to remove pages from the copy you plan to share.",
    ],
    related: ["extract-pdf", "merge-pdf"],
  },
  "images-to-pdf": {
    title: "How to convert images to a PDF",
    steps: [
      "Choose one or more JPEG, PNG, or WebP images.",
      "Reorder the images and select a page size. For A4 or US Letter, you can choose page orientation.",
      "Select Create PDF, then download the document.",
    ],
    heading: "Choose a page size for printing or sharing",
    paragraphs: [
      "Use A4 or US Letter for a document you plan to print. Images are centered with margins and fitted to the page while keeping their proportions. Auto orientation gives wide images landscape pages and tall images portrait pages.",
      "Choose pages fitted to the images for screenshots or artwork that need minimal whitespace. You can include JPEG, PNG, and WebP files in the same PDF and arrange them before exporting.",
    ],
    related: ["merge-pdf", "reorder-pdf"],
  },
  "compress-image": {
    title: "How to compress an image",
    steps: [
      "Choose a JPEG, PNG, or WebP image and select JPEG or WebP for the output.",
      "Set the quality and select Compress image. Lower quality can reduce file size.",
      "Compare the displayed file sizes and download the result. If you need a specific limit, use the Resize Image tool.",
    ],
    heading: "Choose quality based on how the image will be used",
    paragraphs: [
      "Start with a higher quality setting for photos with fine details. If the file is still too large, lower the quality and compare both the byte count and the visible result. A source photo that is already compressed may produce a larger file at a high quality setting.",
      "Choose JPEG for broad compatibility or WebP when you need to preserve transparency. This tool keeps the pixel dimensions of your source image.",
    ],
    related: ["resize-image", "convert-image"],
  },
  "resize-image": {
    title: "How to resize an image by pixels or percentage",
    steps: [
      "Choose one or more images and select a thumbnail to edit it.",
      "Set pixel dimensions, a percentage, or a social preset. Use Crop or Rotate to adjust the preview before exporting.",
      "Choose the output format and an optional maximum file size. Select Resize image for one file or Export all as ZIP for a batch.",
    ],
    heading: "Set the dimensions or fit an upload limit",
    paragraphs: [
      "For an image that starts at 2400 ? 1600 pixels, enter a width of 1200 with the aspect ratio locked to get 1200 ? 800 pixels. You can also select 50% for the same result. Crop first if the destination calls for a different shape.",
      "For a form with a maximum file size, enter its limit in KB or MB. JPEG and WebP can reduce quality to fit. The export can also reduce the pixel dimensions, so check the result if the form specifies both limits.",
    ],
    related: ["compress-image", "crop-rotate-image"],
  },
  "convert-image": {
    title: "How to convert PNG, JPEG, and WebP images",
    steps: [
      "Choose the image you want to convert and select a new output format.",
      "Adjust quality when saving as JPEG or WebP. JPEG fills transparent areas with white.",
      "Select Convert image and download the file in the new format.",
    ],
    heading: "Pick the format for your destination",
    paragraphs: [
      "Use PNG for graphics that need sharp edges and transparency, JPEG for a destination that requires JPG, or WebP for supported websites that benefit from smaller images. PNG and WebP support transparency. JPEG export fills transparent areas with white.",
      "Conversion keeps the image?s pixel width and height. If your form or website also has a size limit, set the dimensions or target size in the resizer before downloading.",
    ],
    related: ["resize-image", "compress-image"],
  },
  "crop-rotate-image": {
    title: "How to crop and rotate an image",
    steps: [
      "Choose an image and select Crop in the preview toolbar.",
      "Drag the crop handles or enter exact dimensions and position. Select Apply crop, then use Rotate clockwise if needed.",
      "Choose your output format and select Export image to download the edited file.",
    ],
    heading: "Frame the image before export",
    paragraphs: [
      "Choose a square crop for a profile photo or enter an exact crop width, height, and position for a screenshot. Drag the selection to keep the subject inside the frame and use the preview to check what will be saved.",
      "Rotation happens after the crop. A 1200 ? 800 crop becomes 800 ? 1200 after a 90-degree turn.",
    ],
    related: ["resize-image", "convert-image"],
  },
  "remove-image-metadata": {
    title: "How to remove metadata from a photo",
    steps: [
      "Choose a JPEG, PNG, or WebP image that you want to share.",
      "Select Remove metadata. FileVeya re-encodes the image in its original format while keeping its displayed orientation.",
      "Download the cleaned image. Re-encoding can change the file size or quality.",
    ],
    heading: "Share a copy without the source photo details",
    paragraphs: [
      "Use this tool before sharing a photo that may contain a GPS location, camera model, or embedded notes. Keep the original if you need its capture information for your records.",
      "The browser encodes a fresh copy from the visible image, which drops the original metadata. The output may include technical tags written by the encoder, and details visible in the photo remain part of the image.",
    ],
    related: ["crop-rotate-image", "convert-image"],
  },
};
