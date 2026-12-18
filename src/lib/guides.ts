import type { ToolId } from "@/tools/catalog";

type GuideSection = {
  id: string;
  heading: string;
  paragraphs?: readonly string[];
  steps?: readonly string[];
  tools?: readonly ToolId[];
};

export type Guide = {
  title: string;
  description: string;
  tool: ToolId;
  sections: readonly GuideSection[];
};

export const guides = {
  "resize-images": {
    title: "How to resize an image by pixels or file size",
    description: "Set exact image dimensions, keep the aspect ratio, or fit a JPEG, PNG, or WebP under a file-size limit. Includes a worked resize example.",
    tool: "resize-image",
    sections: [
      {
        id: "set-pixel-dimensions",
        heading: "Set the pixel dimensions",
        steps: [
          "Choose an image and select Pixels in the Resize Image workspace.",
          "Leave Lock aspect ratio on to keep the original shape. For example, entering a width of 1200 for a 2400 × 1600 image gives an output of 1200 × 800 pixels.",
          "Check the dimensions under the live preview. If your destination needs a square, use Crop and choose the square ratio before entering the new dimensions.",
        ],
        tools: ["resize-image", "crop-rotate-image"],
      },
      {
        id: "fit-file-size-limit",
        heading: "Fit a file-size limit",
        paragraphs: [
          "A form may ask for both dimensions and a maximum file size. Set the dimensions first, then enter the limit under Export settings. For a 500 KB limit, enter 500 and choose KB.",
          "With JPEG and WebP, FileVeya can adjust encoding quality to fit the limit. It can also reduce the dimensions when needed. Check the dimensions and file size shown on the finished download before submitting the image.",
        ],
      },
      {
        id: "choose-format-and-export",
        heading: "Choose a format and export",
        paragraphs: [
          "Choose JPEG if the receiving form asks for it. PNG and WebP can keep transparent pixels. JPEG fills transparent areas with white.",
          "Use Resize image to export the selected image. When you have several images, select each thumbnail to set its dimensions and format, then choose Export all as ZIP.",
        ],
      },
    ],
  },
  "organize-pdf-pages": {
    title: "How to merge, split, and reorder PDF pages",
    description: "Choose the right tool to combine PDF files, rearrange pages, extract a selection, or split a document into separate PDFs.",
    tool: "merge-pdf",
    sections: [
      {
        id: "combine-pdf-files",
        heading: "Combine several PDF files",
        paragraphs: [
          "Use Merge PDFs when you have two or more files and need one document. For a packet with a cover letter and several receipts, put the cover letter first and arrange the receipts in the order you want them to appear.",
        ],
        steps: [
          "Add the source PDFs and select the preview icon if you need to check a file.",
          "Use the arrows to set the file order. Pages inside each source PDF follow their existing order.",
          "Select Merge PDFs, download the combined file, and check the page order.",
        ],
        tools: ["merge-pdf"],
      },
      {
        id: "rearrange-pdf-pages",
        heading: "Rearrange one document",
        paragraphs: [
          "Use Reorder PDF Pages if all pages are already in one document. Move them with the arrows or enter a full sequence. For a four-page PDF, entering 3, 1-2, 4 puts the third page first and keeps the other pages in order.",
        ],
        tools: ["reorder-pdf"],
      },
      {
        id: "extract-or-split",
        heading: "Extract a selection or split it into files",
        paragraphs: [
          "Extract PDF Pages puts your selection together in one new PDF. Enter 2, 4-6 to keep page 2 followed by pages 4 through 6.",
          "Split PDF creates separate files in a ZIP. Choose Custom ranges and enter 1-3, 4-6 to get two PDFs, or set Pages per PDF to 1 for a separate file per page.",
          "Check the output if the original contains bookmarks or interactive form fields. Copying pages to a new PDF may omit document-level information, and editing a signed PDF can invalidate its signature.",
        ],
        tools: ["extract-pdf", "split-pdf"],
      },
    ],
  },
  "remove-photo-metadata": {
    title: "How to remove photo metadata before sharing",
    description: "Remove source GPS coordinates, camera details, and comments from a JPEG, PNG, or WebP before sharing a copy.",
    tool: "remove-image-metadata",
    sections: [
      {
        id: "photo-metadata",
        heading: "What photo metadata can contain",
        paragraphs: [
          "A photo can store information alongside its pixels, including camera settings, a capture date, comments, and GPS coordinates. The tags present depend on the device and software that saved the file.",
          "If you want to share a picture while keeping the original information for your own records, export a cleaned copy.",
        ],
      },
      {
        id: "export-a-cleaned-copy",
        heading: "Export a cleaned copy",
        steps: [
          "Open Remove Image Metadata and choose a JPEG, PNG, or WebP file.",
          "Select Remove metadata. FileVeya creates a new file in the original format and keeps the image’s displayed orientation.",
          "Download the cleaned copy and select that file when attaching the image.",
        ],
        tools: ["remove-image-metadata"],
      },
      {
        id: "before-sharing",
        heading: "Review the file before sharing",
        paragraphs: [
          "Re-encoding can change the file size or quality, and your browser may add its own technical tags. If a service requires a maximum file size, you can set one in Resize Image.",
          "Check the visible photo as well. If it shows a street sign, address, or other identifying detail, decide whether to crop the area before sharing.",
        ],
        tools: ["resize-image", "crop-rotate-image"],
      },
    ],
  },
} as const satisfies Record<string, Guide>;

export type GuideId = keyof typeof guides;
export const guideIds = Object.keys(guides) as GuideId[];
export const guideHref = (id: GuideId) => `/guides/${id}/`;

export function isGuideId(id: string): id is GuideId {
  return Object.hasOwn(guides, id);
}

export function guideForTool(id: ToolId): GuideId | undefined {
  return guideIds.find((guideId) => {
    const guide: Guide = guides[guideId];
    return guide.tool === id || guide.sections.some(({ tools }) => tools?.includes(id));
  });
}
