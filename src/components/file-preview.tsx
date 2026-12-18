"use client";

import { useEffect, useState } from "react";
import { ExternalLink, FileText, Image as ImageIcon } from "lucide-react";

export function useObjectUrl(blob: Blob | undefined) {
  const [entry, setEntry] = useState<{ blob: Blob; url: string }>();
  useEffect(() => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    // Keep allocation and revocation in the same lifecycle, outside rendering.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setEntry({ blob, url });
    return () => URL.revokeObjectURL(url);
  }, [blob]);
  return entry?.blob === blob ? entry?.url : undefined;
}

export function ImagePreview({ file, onDimensions }: {
  file: Blob;
  onDimensions?: (width: number, height: number) => void;
}) {
  const url = useObjectUrl(file);
  if (!url) return <ImageIcon aria-hidden="true" />;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- Blob URLs stay within the browser.
    <img src={url} alt="" onLoad={({ currentTarget }) => onDimensions?.(currentTarget.naturalWidth, currentTarget.naturalHeight)} />
  );
}

export function PdfPreview({ file }: { file: File }) {
  const url = useObjectUrl(file);
  if (!url) return <FileText size={20} aria-hidden="true" />;
  return (
    <a href={url} target="_blank" rel="noreferrer" className="pdf-preview" aria-label={`Preview ${file.name} (opens in new tab)`} title="Preview PDF">
      <FileText size={21} aria-hidden="true" /><ExternalLink size={11} aria-hidden="true" />
    </a>
  );
}
