"use client";

import { Check, Download } from "lucide-react";
import { ImagePreview, useObjectUrl } from "@/components/file-preview";
import { Button } from "@/components/ui/button";
import { formatBytes } from "@/lib/utils";
import type { ProcessResult } from "@/tools/processing";

export function FileResult({ result, sourceSize }: { result: ProcessResult; sourceSize: number }) {
  const url = useObjectUrl(result.blob);
  const isImage = result.width !== undefined;
  const change = Math.round((1 - result.blob.size / sourceSize) * 100);
  return (
    <div className="result">
      <span className="file-thumb">{isImage ? <ImagePreview file={result.blob} /> : <Check size={21} aria-hidden="true" />}</span>
      <div className="file-label">
        <strong>{result.name}</strong>
        <span>{formatBytes(result.blob.size)}{isImage
          ? ` · ${result.width} × ${result.height} px`
          : result.documents !== undefined
            ? ` · ${result.documents} ${result.documents === 1 ? "PDF" : "PDFs"}`
            : result.pages !== undefined ? ` · ${result.pages} ${result.pages === 1 ? "page" : "pages"}` : ""}
          {isImage && change !== 0 && ` · ${Math.abs(change)}% ${change > 0 ? "smaller" : "larger"}`}</span>
      </div>
      {url && <Button asChild><a href={url} download={result.name}><Download aria-hidden="true" /> Download</a></Button>}
    </div>
  );
}
