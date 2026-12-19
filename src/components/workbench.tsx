"use client";

import { Suspense, useRef, useState } from "react";
import { ArrowDown, ArrowUp, UploadCloud, X } from "lucide-react";
import { ImagePreview, PdfPreview } from "@/components/file-preview";
import { FileResult } from "@/components/file-result";
import { Button } from "@/components/ui/button";
import { formatBytes } from "@/lib/utils";
import { tools } from "@/tools/catalog";
import { workspaces, type WorkbenchToolId } from "@/tools/workspaces";
import { useBrowserJob } from "@/tools/use-browser-job";
import type { ToolOptions, ToolRequest } from "@/tools/processing";

const imageTypes = /\.(png|jpe?g|webp)$/i;
const imageMime = /^(image\/(png|jpeg|webp))$/;
const mib = 1024 ** 2;
type SelectedFile = { key: number; file: File };

export function Workbench({ id }: { id: WorkbenchToolId }) {
  const { input, multiple = false, minFiles = 1, orderLabel, Settings, createWorker } = workspaces[id];
  const isPdf = input === "pdf";
  const fileLabel = isPdf ? "PDF" : "image";
  const accept = isPdf ? ".pdf,application/pdf" : ".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp";
  const limit = isPdf ? 150 : 50;
  const [files, setFiles] = useState<SelectedFile[]>([]);
  const [dimensions, setDimensions] = useState<{ width: number; height: number }>();
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const job = useBrowserJob();
  const { progress, result } = job;
  const fileKey = useRef(0);
  const dragDepth = useRef(0);
  const fileInput = useRef<HTMLInputElement>(null);
  const busy = Boolean(progress);

  function replaceFiles(next: SelectedFile[]) {
    setFiles(next);
    job.reset();
    setStatus("");
    setError("");
    if (!isPdf) setDimensions(undefined);
  }

  function addFiles(incoming: File[]) {
    if (job.isRunning() || !incoming.length) return;
    if (!multiple && incoming.length !== 1) return setError(`Choose one ${fileLabel} at a time.`);
    const invalid = incoming.find((file) => !file.size || (isPdf
      ? file.type !== "application/pdf" && !/\.pdf$/i.test(file.name)
      : !imageMime.test(file.type) && !imageTypes.test(file.name)));
    if (invalid) return setError(`“${invalid.name}” is empty or has an unsupported file type.`);
    const entries = incoming.map((file) => ({ file, key: ++fileKey.current }));
    const next = multiple ? [...files, ...entries] : entries;
    if (next.reduce((total, { file }) => total + file.size, 0) > limit * mib) {
      return setError(`Choose up to ${limit} MB ${multiple ? "of files in total" : "per file"}.`);
    }
    replaceFiles(next);
  }

  function move(index: number, offset: number) {
    const next = [...files];
    const destination = index + offset;
    [next[index], next[destination]] = [next[destination], next[index]];
    replaceFiles(next);
    setStatus(`${next[destination].file.name} moved to position ${destination + 1}.`);
  }

  function start(options?: ToolOptions) {
    if (job.isRunning() || files.length < minFiles) return;
    setError("");
    setStatus("");
    const request: ToolRequest<ToolOptions | undefined> = { files: files.map(({ file }) => file), options };
    job.start(createWorker, request);
  }

  return (
    <div className="workbench">
      <div className={`drop-zone${dragging ? " is-dragging" : ""}`}
        onDragEnter={(event) => { event.preventDefault(); dragDepth.current++; if (!busy) setDragging(true); }}
        onDragOver={(event) => { event.preventDefault(); event.dataTransfer.dropEffect = busy ? "none" : "copy"; }}
        onDragLeave={(event) => { event.preventDefault(); if (--dragDepth.current <= 0) { dragDepth.current = 0; setDragging(false); } }}
        onDrop={(event) => { event.preventDefault(); dragDepth.current = 0; setDragging(false); addFiles(Array.from(event.dataTransfer.files)); }}>
        <span className="upload-icon"><UploadCloud size={24} aria-hidden="true" /></span>
        <h2>{multiple ? `Drop ${fileLabel} files here` : `Drop ${isPdf ? "a" : "an"} ${fileLabel} here`}</h2>
        <p>{isPdf ? "PDF" : "JPEG, PNG, or WebP"} · up to {limit} MB{multiple && " total"}</p>
        <input ref={fileInput} type="file" hidden aria-label={`${isPdf ? "PDF" : "Image"} ${multiple ? "files" : "file"}`}
          accept={accept} multiple={multiple} disabled={busy} onChange={(event) => {
            addFiles(Array.from(event.target.files ?? []));
            event.target.value = "";
          }} />
        <Button type="button" variant="outline" disabled={busy} onClick={() => fileInput.current?.click()}>
          Choose {fileLabel}{multiple && "s"}
        </Button>
      </div>

      {files.length > 0 && <>
        <div className="queue-heading"><h2>{orderLabel ?? `Selected ${fileLabel}`}</h2>
          {multiple && <p>Use the arrows to reorder files.</p>}
        </div>
        <ol className="file-list">
          {files.map(({ file, key }, index) => <li className="file-row" key={key}>
            <span className="file-thumb">{isPdf ? <PdfPreview file={file} /> :
              <ImagePreview file={file} onDimensions={multiple ? undefined : (width, height) => setDimensions({ width, height })} />}</span>
            <div className="file-label"><strong title={file.name}>{file.name}</strong>
              <span>{formatBytes(file.size)}{!isPdf && dimensions && ` · ${dimensions.width} × ${dimensions.height} px`}</span></div>
            <div className="file-actions">
              {multiple && <>
                <Button type="button" variant="ghost" size="icon" disabled={busy || index === 0} aria-label={`Move ${file.name} up`} onClick={() => move(index, -1)}><ArrowUp /></Button>
                <Button type="button" variant="ghost" size="icon" disabled={busy || index === files.length - 1} aria-label={`Move ${file.name} down`} onClick={() => move(index, 1)}><ArrowDown /></Button>
              </>}
              <Button type="button" variant="ghost" size="icon" disabled={busy} aria-label={`Remove ${file.name}`}
                onClick={() => replaceFiles(files.filter((_, position) => position !== index))}><X /></Button>
            </div>
          </li>)}
        </ol>
        <Suspense fallback={<p className="settings-note" role="status">Loading tool settings…</p>}>
          {Settings && <Settings key={multiple ? id : files[0].key} file={files[0].file} disabled={busy} onSubmit={start} />}
          {files.length < minFiles && <p className="settings-note">Add one more {fileLabel} to continue.</p>}
          {progress ? (
            <div className="progress-block">
              <div><label htmlFor="job-progress">{progress.label}</label><span>{progress.percent}%</span></div>
              <progress id="job-progress" max={100} value={progress.percent} />
              <Button type="button" variant="outline" onClick={job.cancel}>Cancel</Button>
            </div>
          ) : Settings ? <Button type="submit" size="lg" form="tool-settings" disabled={files.length < minFiles}>{tools[id].action}</Button>
            : <Button type="button" size="lg" disabled={files.length < minFiles} onClick={() => start()}>{tools[id].action}</Button>}
        </Suspense>
      </>}
      {(error || job.error) && <p className="error-message" role="alert">{error || job.error}</p>}
      <p className="sr-only" role="status">{status || job.status}</p>
      {result && <FileResult result={result} sourceSize={files[0].file.size} />}
    </div>
  );
}
