"use client";

import { useId, useRef, useState } from "react";
import { ArrowRight, Crop, ImagePlus, Info, Plus, RotateCw, ShieldCheck, X } from "lucide-react";
import { FileResult } from "@/components/file-result";
import { useObjectUrl } from "@/components/file-preview";
import { Button } from "@/components/ui/button";
import { formatBytes } from "@/lib/utils";
import { imageFormats, validDimensions, type StudioImageOptions, type ToolRequest } from "../processing";
import { useBrowserJob } from "../use-browser-job";
import { createImageWorker } from "./create-worker";
import { fitOutputCrop, rotatedSize, type CropRect, type Rotation } from "./crop";
import { CropDialog } from "./crop-dialog";
import { StudioImage, type ImageSize } from "./studio-image";
import { defaultResizeSettings, outputSize, StudioSettings, type ResizeSettings } from "./studio-settings";

const MAX_FILE_BYTES = 50 * 1024 ** 2;
const accept = ".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp";

export function ImageStudio({ purpose }: { purpose: StudioImageOptions["purpose"] }) {
  const [file, setFile] = useState<File>();
  const [source, setSource] = useState<ImageSize>();
  const [crop, setCrop] = useState<CropRect>();
  const [rotation, setRotation] = useState<Rotation>(0);
  const [settings, setSettings] = useState<ResizeSettings>(defaultResizeSettings);
  const [cropOpen, setCropOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const face = useId();
  const preview = useObjectUrl(file);
  const job = useBrowserJob();
  const busy = Boolean(job.progress);
  const original = source && { x: 0, y: 0, ...source };
  const activeCrop = crop ?? original;
  const base = activeCrop && rotatedSize(activeCrop, rotation);
  const output = base && (purpose === "resize" ? outputSize(settings, base) : base);
  const valid = output && validDimensions(output.width, output.height);
  const outputCrop = activeCrop && valid && purpose === "resize" && settings.mode === "preset"
    ? fitOutputCrop(activeCrop, rotation, output.width, output.height) : activeCrop;
  const visibleSize = valid ? output : base;

  function setImage(next: File | undefined) {
    setFile(next);
    setSource(undefined);
    setCrop(undefined);
    setRotation(0);
    setSettings(defaultResizeSettings);
    setInfoOpen(false);
    setError("");
    job.reset();
  }

  function select(incoming: File[]) {
    if (!incoming.length || job.isRunning()) return;
    if (incoming.length !== 1) return setError("Choose one image at a time.");
    const next = incoming[0];
    if (!next.size || (!/^image\/(png|jpeg|webp)$/.test(next.type) && !/\.(png|jpe?g|webp)$/i.test(next.name))) {
      return setError("Choose a valid JPEG, PNG, or WebP image.");
    }
    if (next.size > MAX_FILE_BYTES) return setError("Choose an image up to 50 MB.");
    setImage(next);
  }

  function changeSettings(next: ResizeSettings) {
    setSettings(next);
    setError("");
    job.reset();
  }

  function start() {
    if (!file || !output || !valid || job.isRunning()) return;
    const bytes = settings.limit ? Math.floor(Number(settings.limit) * (settings.unit === "MB" ? 1024 ** 2 : 1024)) : undefined;
    if (bytes !== undefined && (!Number.isSafeInteger(bytes) || bytes < 1)) return setError("Enter a positive maximum file size.");
    setError("");
    const request: ToolRequest<StudioImageOptions> = {
      files: [file],
      options: {
        mode: "studio", purpose, format: settings.format, width: output.width, height: output.height,
        crop, rotation, bytes, fit: purpose === "resize" && settings.mode === "preset" ? "cover" : undefined,
      },
    };
    job.start(createImageWorker, request);
  }

  return (
    <div className="image-studio">
      <input ref={input} aria-label="Image file" type="file" hidden accept={accept} disabled={busy}
        onChange={(event) => { select(Array.from(event.target.files ?? [])); event.target.value = ""; }} />
      <div className="studio-main">
        <section className="studio-preview-panel" aria-label="Image workspace">
          <div className="studio-toolbar">
            <div className="studio-toolbar-meta">
              <h2>{file ? "Preview" : "Image workspace"}</h2>
              {file && <span title={file.name}>{file.name}</span>}
            </div>
            {file && <div className="studio-toolbar-actions">
              <Button type="button" variant="outline" className="studio-crop-trigger" disabled={!source || busy} onClick={() => setCropOpen(true)}><Crop /> Crop</Button>
              <Button type="button" variant="ghost" size="icon" aria-label="Rotate clockwise" title="Rotate clockwise" disabled={!source || busy}
                onClick={() => {
                  setRotation(((rotation + 90) % 360) as Rotation);
                  changeSettings({ ...settings, pixelSize: { width: settings.pixelSize.height, height: settings.pixelSize.width } });
                }}><RotateCw /></Button>
              <Button type="button" variant="ghost" size="icon" aria-label="Image information" title="Image information"
                aria-expanded={infoOpen} aria-controls={face} onClick={() => setInfoOpen(!infoOpen)}><Info /></Button>
              <Button type="button" variant="ghost" size="icon" aria-label="Remove image" title="Remove image" disabled={busy}
                onClick={() => setImage(undefined)}><X /></Button>
            </div>}
          </div>

          <div className={`studio-stage studio-checker${dragging ? " is-dragging" : ""}`}
            onDragOver={(event) => { event.preventDefault(); if (!busy) setDragging(true); }}
            onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false); }}
            onDrop={(event) => {
              event.preventDefault();
              setDragging(false);
              select(Array.from(event.dataTransfer.files));
            }}>
            {!file && <div className="studio-drop">
              <span className="studio-empty-icon"><ImagePlus size={29} aria-hidden="true" /></span>
              <h3>Drop an image here</h3>
              <p>JPEG, PNG, or WebP up to 50 MB</p>
              <Button type="button" size="lg" onClick={() => input.current?.click()}><Plus /> Choose image</Button>
            </div>}
            {file && preview && !source && (
              // eslint-disable-next-line @next/next/no-img-element -- Read dimensions from the local image preview.
              <img key={preview} className="sr-only" src={preview} alt="" onLoad={(event) => {
                const { naturalWidth: width, naturalHeight: height } = event.currentTarget;
                if (validDimensions(width, height)) setSource({ width, height });
                else setError("This image exceeds the supported pixel limits.");
              }} onError={() => setError("This image could not be opened. Try a valid JPEG, PNG, or WebP.")} />
            )}
            {file && !source && <div className="studio-drop">
              <p>{error ? "Preview unavailable" : "Opening image…"}</p>
              <Button type="button" variant="outline" onClick={() => input.current?.click()}>Choose another image</Button>
            </div>}
            {preview && source && outputCrop && visibleSize && <div className="studio-stage-picture"
              style={{ width: `min(100%, ${385 * visibleSize.width / visibleSize.height}px)` }}>
              <StudioImage src={preview} source={source} crop={outputCrop} rotation={rotation} output={visibleSize} alt="Image preview" />
            </div>}
          </div>

          {file && <div className="studio-image-footer">
            <div className="studio-measurements">
              <div><span>Original</span><strong>{source ? `${source.width} × ${source.height}` : "—"}</strong></div>
              <ArrowRight size={16} aria-hidden="true" />
              <div className="studio-output-measurement"><span>Output</span><strong>{valid ? `${output.width} × ${output.height}` : "—"}</strong></div>
            </div>
            <Button type="button" variant="outline" disabled={busy} onClick={() => input.current?.click()}><Plus /> Replace image</Button>
          </div>}
          {file && infoOpen && <dl id={face} className="studio-file-details">
            <div><dt>File size</dt><dd>{formatBytes(file.size)}</dd></div>
            <div><dt>File format</dt><dd>{imageFormats[file.type as keyof typeof imageFormats]?.label ?? file.name.split(".").pop()?.toUpperCase()}</dd></div>
            <div><dt>Rotation</dt><dd>{rotation}°</dd></div>
          </dl>}
        </section>

        <form className="studio-sidebar" onSubmit={(event) => { event.preventDefault(); start(); }}>
          <StudioSettings value={settings} base={base} disabled={!source || busy} purpose={purpose}
            onChange={changeSettings} onCrop={() => setCropOpen(true)} />
          <div className="studio-export">
            {job.progress ? <div className="progress-block">
              <div><label htmlFor="studio-progress">{job.progress.label}</label><span>{job.progress.percent}%</span></div>
              <progress id="studio-progress" max={100} value={job.progress.percent} />
              <Button type="button" variant="outline" onClick={job.cancel}>Cancel</Button>
            </div> : <Button type="submit" size="lg" disabled={!valid}>
              {purpose === "resize" ? "Resize image" : "Export image"} <ArrowRight />
            </Button>}
            <p><ShieldCheck size={15} aria-hidden="true" /> Processed on your device</p>
          </div>
        </form>
      </div>
      {output && !valid && <p className="error-message" role="alert">Enter dimensions up to 16,384 pixels per side and 40 megapixels total.</p>}
      {(error || job.error) && <p className="error-message" role="alert">{error || job.error}</p>}
      <span className="sr-only" role="status">{job.status}</span>
      {file && job.result && <FileResult result={job.result} sourceSize={file.size} />}
      {cropOpen && preview && source && <CropDialog src={preview} source={source} crop={crop} rotation={rotation}
        onDismiss={() => setCropOpen(false)} onApply={(next) => {
          setCrop(next);
          setCropOpen(false);
          changeSettings({ ...settings, pixelSize: {} });
        }} />}
    </div>
  );
}
