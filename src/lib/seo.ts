import type { Metadata } from "next";
import { guideHref, guideIds, guides, type GuideId } from "@/lib/guides";
import { toolHref, toolIds, type ToolId } from "@/tools/catalog";

export const siteName = "FileVeya";
export const siteUrl = new URL("https://fileveya.addinexpert.com");
export const socialImage = {
  url: "/og/fileveya.png",
  width: 1200,
  height: 630,
  alt: "FileVeya — Free PDF and image tools",
  type: "image/png",
};

type PageSeo = {
  path: string;
  title: string;
  description: string;
  type?: "website" | "article";
};

export const sitePages = {
  home: {
    path: "/",
    title: "Free Online PDF & Image Tools – Merge & Resize | FileVeya",
    description: "Merge, split, and reorder PDFs. Resize, compress, and convert images. FileVeya runs in your browser and keeps files on your device. No account needed.",
  },
  tools: {
    path: "/tools/",
    title: "All PDF and Image Tools",
    description: "Find the right browser tool to edit PDF pages, turn images into a PDF, or resize, compress, convert, crop, and clean photos.",
  },
  guides: {
    path: "/guides/",
    title: "PDF and Image Guides",
    description: "Step-by-step FileVeya guides for resizing images, organizing PDF pages, and removing photo metadata before sharing.",
  },
  about: {
    path: "/about/",
    title: "About",
    description: "Learn why FileVeya runs PDF and image tools in your browser and how to inspect, run, or contribute to the MIT-licensed project.",
  },
  privacy: {
    path: "/privacy/",
    title: "Privacy",
    description: "See how FileVeya processes PDFs and images locally, what your browser stores, and what happens when you download a file.",
  },
} satisfies Record<string, PageSeo>;

const toolPages = {
  "merge-pdf": {
    title: "Merge PDFs into One File",
    description: "Combine multiple PDF files into one document in any order. Preview the originals and merge up to 150 MB of PDFs directly in your browser.",
  },
  "split-pdf": {
    title: "Split PDF by Page or Range",
    description: "Split a PDF into single pages, equal groups, or custom page ranges. Download the resulting PDF files together in a ZIP archive.",
  },
  "extract-pdf": {
    title: "Extract PDF Pages into a New File",
    description: "Copy individual pages and page ranges from a PDF into one new document. Choose the order of the extracted pages and save the result locally.",
  },
  "reorder-pdf": {
    title: "Reorder and Rearrange PDF Pages",
    description: "Rearrange PDF pages using page preview links, move buttons, or a typed page sequence. Download the PDF with all its pages in the new order.",
  },
  "images-to-pdf": {
    title: "Convert JPG, PNG, and WebP Images to PDF",
    description: "Turn photos, scans, or screenshots into one PDF with an image on each page. Choose A4, US Letter, or a page sized to each image.",
  },
  "compress-image": {
    title: "Compress Images to Smaller JPEG or WebP Files",
    description: "Reduce the file size of a JPG, PNG, or WebP image with adjustable JPEG or WebP quality. Compare the original and output file sizes before saving.",
  },
  "resize-image": {
    title: "Resize Images by Pixels, Percentage, or File Size",
    description: "Resize JPG, PNG, and WebP images to specific dimensions, a percentage, or a social preset. Set an optional maximum file size or export a batch as ZIP.",
  },
  "convert-image": {
    title: "Convert Images Between PNG, JPEG, and WebP",
    description: "Convert a PNG, JPEG, or WebP image to another supported format in your browser. Keep its pixel dimensions and adjust JPEG or WebP output quality.",
  },
  "crop-rotate-image": {
    title: "Crop and Rotate Images",
    description: "Crop photos with a visual frame, an aspect ratio preset, or exact pixel coordinates. Rotate JPG, PNG, and WebP images by 90-degree steps.",
  },
  "remove-image-metadata": {
    title: "Remove Image Metadata and GPS Location",
    description: "Remove source GPS coordinates, camera details, and comments from JPEG, PNG, and WebP photos. Save a cleaned copy in the original image format.",
  },
} satisfies Record<ToolId, Omit<PageSeo, "path">>;

export const indexablePaths = [
  ...Object.values(sitePages).map(({ path }) => path),
  ...toolIds.map(toolHref),
  ...guideIds.map(guideHref),
];

export function absoluteUrl(path: string) {
  return new URL(path, siteUrl).href;
}

export function pageMetadata({ path, title, description, type = "website" }: PageSeo): Metadata {
  const fullTitle = path === sitePages.home.path ? title : `${title} | ${siteName}`;
  const url = absoluteUrl(path);
  const image = { ...socialImage, url: absoluteUrl(socialImage.url) };
  return {
    title: { absolute: fullTitle },
    description,
    alternates: { canonical: url },
    openGraph: { type, url, title: fullTitle, description, siteName, locale: "en_US", images: [image] },
    twitter: { card: "summary_large_image", title: fullTitle, description, images: [image] },
  };
}

export function toolMetadata(id: ToolId) {
  return pageMetadata({ ...toolPages[id], path: toolHref(id) });
}

export function guideMetadata(id: GuideId) {
  const { title, description } = guides[id];
  return pageMetadata({ path: guideHref(id), title, description, type: "article" });
}
