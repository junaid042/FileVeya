"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Check, Download, UploadCloud, X } from "lucide-react";
import { ImagePreview, PdfPreview, useObjectUrl } from "@/components/file-preview";
import { Button } from "@/components/ui/button";
import { formatBytes } from "@/lib/utils";
import { tools, type ToolId } from "@/tools/catalog";
import { ImageSettings } from "@/tools/image/options";
import type { ImageOptions, ProcessResult, WorkerReply } from "@/tools/processing";

const imageTypes = /\.(png|jpe?g|webp)$/i;
const imageMime = /^(image\/(png|jpeg|webp))$/;
const mib = 1024 ** 2;
type SelectedFile = { key: number; file: File };

function Result({ result, sourceSize }: { result: ProcessResult; sourceSize: number }) {
  const url = useObjectUrl(result.blob);
  const isImage = result.width !== undefined;
  const change = Math.round((1 - result.blob.size / sourceSize) * 100);
  return (
    <div className="result">
      <span className="file-thumb">{isImage ? <ImagePreview file={result.blob} /> : <Check size={21} aria-hidden="true" />}</span>
      <div className="file-label">
        <strong>{result.name}</strong>
        <span>{formatBytes(result.blob.size)} · {isImage
          ? `${result.width} × ${result.height} px`
          : `${result.pages} ${result.pages === 1 ? "page" : "pages"}`}
          {isImage && change !== 0 && ` · ${Math.abs(change)}% ${change > 0 ? "smaller" : "larger"}`}</span>
      </div>
      {url && <Button asChild><a href={url} download={result.name}><Download aria-hidden="true" /> Download</a></Button>}
    </div>
  );
}

export function Workbench({ id }: { id: ToolId }) {
  const isPdf = id === "merge-pdf";
  const [files, setFiles] = useState<SelectedFile[]>([]);
  const [dimensions, setDimensions] = useState<{ width: number; height: number }>();
  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState<{ percent: number; label: string }>();
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [result, setResult] = useState<ProcessResult>();
  const workerRef = useRef<Worker | null>(null);
  const fileKey = useRef(0);
  const dragDepth = useRef(0);
  const fileInput = useRef<HTMLInputElement>(null);
  const busy = Boolean(progress);

  useEffect(() => () => workerRef.current?.terminate(), []);

  function replaceFiles(next: SelectedFile[]) {
    setFiles(next);
    setResult(undefined);
    setStatus("");
    setError("");
    if (!isPdf) setDimensions(undefined);
  }

  function addFiles(incoming: File[]) {
    if (workerRef.current || !incoming.length) return;
    if (!isPdf && incoming.length !== 1) return setError("Choose one image at a time.");
    const invalid = incoming.find((file) => !file.size || (isPdf
      ? file.type !== "application/pdf" && !/\.pdf$/i.test(file.name)
      : !imageMime.test(file.type) && !imageTypes.test(file.name)));
    if (invalid) return setError(`“${invalid.name}” is empty or has an unsupported file type.`);
    const entries = incoming.map((file) => ({ file, key: ++fileKey.current }));
    const next = isPdf ? [...files, ...entries] : entries;
    if (next.reduce((total, { file }) => total + file.size, 0) > (isPdf ? 150 : 50) * mib) {
      return setError(isPdf ? "Choose up to 150 MB of PDFs per merge." : "Choose an image up to 50 MB.");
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

  function stop() {
    workerRef.current?.terminate();
    workerRef.current = null;
    setProgress(undefined);
  }

  function start(options?: ImageOptions) {
    if (workerRef.current) return;
    setError("");
    setStatus("");
    setResult(undefined);
    try {
      const worker = isPdf
        ? new Worker(new URL("../tools/merge-pdf/worker.ts", import.meta.url))
        : new Worker(new URL("../tools/image/worker.ts", import.meta.url));
      workerRef.current = worker;
      setProgress({ percent: 0, label: "Starting" });
      const fail = (message: string) => { stop(); setError(message); };
      worker.onerror = () => fail("Processing stopped unexpectedly. Try a smaller file or reload the page.");
      worker.onmessageerror = () => fail("The browser could not open the processing result.");
      worker.onmessage = ({ data }: MessageEvent<WorkerReply>) => {
        if (data.type === "progress") setProgress(data);
        if (data.type === "error") fail(data.message);
        if (data.type === "done") {
          stop();
          setResult(data.result);
          setStatus("Processing complete. Your download is ready.");
        }
      };
      worker.postMessage(isPdf ? files.map(({ file }) => file) : { file: files[0].file, options });
    } catch {
      stop();
      setError("Could not start the browser worker. Reload the page and try again.");
    }
  }

  return (
    <div className="workbench">
      <div className={`drop-zone${dragging ? " is-dragging" : ""}`}
        onDragEnter={(event) => { event.preventDefault(); dragDepth.current++; if (!busy) setDragging(true); }}
        onDragOver={(event) => { event.preventDefault(); event.dataTransfer.dropEffect = busy ? "none" : "copy"; }}
        onDragLeave={(event) => { event.preventDefault(); if (--dragDepth.current <= 0) { dragDepth.current = 0; setDragging(false); } }}
        onDrop={(event) => { event.preventDefault(); dragDepth.current = 0; setDragging(false); addFiles(Array.from(event.dataTransfer.files)); }}>
        <span className="upload-icon"><UploadCloud size={24} aria-hidden="true" /></span>
        <h2>{isPdf ? "Drop PDF files here" : "Drop an image here"}</h2>
        <p>{isPdf ? "PDF · up to 150 MB total" : "JPEG, PNG, or WebP · up to 50 MB"}</p>
        <input ref={fileInput} type="file" hidden aria-label={isPdf ? "PDF files" : "Image file"}
          accept={isPdf ? ".pdf,application/pdf" : ".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"}
          multiple={isPdf} disabled={busy} onChange={(event) => {
            addFiles(Array.from(event.target.files ?? []));
            event.target.value = "";
          }} />
        <Button type="button" variant="outline" disabled={busy} onClick={() => fileInput.current?.click()}>
          {isPdf ? "Choose PDFs" : "Choose image"}
        </Button>
      </div>

      {files.length > 0 && <>
        <div className="queue-heading"><h2>{isPdf ? "Merge order" : "Selected image"}</h2>
          {isPdf && <p>Use the arrows to reorder files.</p>}
        </div>
        <ol className="file-list">
          {files.map(({ file, key }, index) => <li className="file-row" key={key}>
            <span className="file-thumb">{isPdf ? <PdfPreview file={file} /> :
              <ImagePreview file={file} onDimensions={(width, height) => setDimensions({ width, height })} />}</span>
            <div className="file-label"><strong title={file.name}>{file.name}</strong>
              <span>{formatBytes(file.size)}{!isPdf && dimensions && ` · ${dimensions.width} × ${dimensions.height} px`}</span></div>
            <div className="file-actions">
              {isPdf && <>
                <Button type="button" variant="ghost" size="icon" disabled={busy || index === 0} aria-label={`Move ${file.name} up`} onClick={() => move(index, -1)}><ArrowUp /></Button>
                <Button type="button" variant="ghost" size="icon" disabled={busy || index === files.length - 1} aria-label={`Move ${file.name} down`} onClick={() => move(index, 1)}><ArrowDown /></Button>
              </>}
              <Button type="button" variant="ghost" size="icon" disabled={busy} aria-label={`Remove ${file.name}`}
                onClick={() => replaceFiles(files.filter((_, position) => position !== index))}><X /></Button>
            </div>
          </li>)}
        </ol>
        {!isPdf && <ImageSettings key={files[0].key} compress={id === "compress-image"} dimensions={dimensions} disabled={busy} onSubmit={start} />}
        {isPdf && files.length === 1 && <p className="settings-note">Add one more PDF to start a merge.</p>}
        {progress ? (
          <div className="progress-block">
            <div><label htmlFor="job-progress">{progress.label}</label><span>{progress.percent}%</span></div>
            <progress id="job-progress" max={100} value={progress.percent} />
            <Button type="button" variant="outline" onClick={() => { stop(); setStatus("Processing canceled."); }}>Cancel</Button>
          </div>
        ) : isPdf ? <Button type="button" size="lg" disabled={files.length < 2} onClick={() => start()}>{tools[id].action}</Button>
          : <Button type="submit" size="lg" form="image-settings">{tools[id].action}</Button>}
      </>}
      {error && <p className="error-message" role="alert">{error}</p>}
      <p className="sr-only" role="status">{status}</p>
      {result && <Result result={result} sourceSize={files[0].file.size} />}
    </div>
  );
}
