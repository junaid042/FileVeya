"use client";

import { useId, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { ArrowRight, Crop, FileArchive, ImagePlus, Info, Plus, RotateCw, ShieldCheck, X } from "lucide-react";
import { FileResult } from "@/components/file-result";
import { useObjectUrl } from "@/components/file-preview";
import { Button } from "@/components/ui/button";
import { formatBytes } from "@/lib/utils";
import { imageFormats, maxStudioImages, validDimensions, type StudioImageOptions, type ToolRequest } from "../processing";
import { useBrowserJob } from "../use-browser-job";
import { createImageWorker } from "./create-worker";
import { fitOutputCrop, rotatedSize, type CropRect, type Rotation } from "./crop";
import { StudioImage, type ImageSize } from "./studio-image";
import { defaultResizeSettings, outputSize, StudioSettings, type ResizeSettings } from "./studio-settings";

const CropDialog = dynamic(() => import("./crop-dialog").then((module) => module.CropDialog), {
  loading: () => <p className="settings-note" role="status">Loading crop editor…</p>,
});

const MAX_FILE_BYTES = 50 * 1024 ** 2;
const accept = ".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp";

type StudioEntry = {
  id: number;
  file: File;
  source?: ImageSize;
  error?: string;
  crop?: CropRect;
  rotation: Rotation;
  settings: ResizeSettings;
};

function getExport(entry: StudioEntry, purpose: StudioImageOptions["purpose"]): StudioImageOptions {
  if (!entry.source) throw new Error(entry.error || "Wait for the image preview to load.");
  const { crop, rotation, settings } = entry;
  const base = rotatedSize(crop ?? { x: 0, y: 0, ...entry.source }, rotation);
  const output = purpose === "resize" ? outputSize(settings, base) : base;
  if (!validDimensions(output.width, output.height)) throw new Error("Enter dimensions up to 16,384 pixels per side and 40 megapixels total.");
  const bytes = settings.limit ? Math.floor(Number(settings.limit) * (settings.unit === "MB" ? 1024 ** 2 : 1024)) : undefined;
  if (bytes !== undefined && (!Number.isSafeInteger(bytes) || bytes < 1)) throw new Error("Enter a positive maximum file size.");
  return {
    ...output, mode: "studio", purpose, format: settings.format, crop, rotation, bytes,
    fit: purpose === "resize" && settings.mode === "preset" ? "cover" : undefined,
  };
}

function StudioThumbnail({ entry, current, disabled, onSelect, onRead }: {
  entry: StudioEntry;
  current: boolean;
  disabled: boolean;
  onSelect: () => void;
  onRead: (patch: Pick<StudioEntry, "source" | "error">) => void;
}) {
  const src = useObjectUrl(entry.file);
  return <button type="button" className="studio-thumbnail" aria-label={`Edit ${entry.file.name}`}
    aria-pressed={current} title={entry.file.name} disabled={disabled} onClick={onSelect}>
    <span>
      {src && !entry.error && (
        // eslint-disable-next-line @next/next/no-img-element -- Local thumbnail also supplies source dimensions.
        <img src={src} alt="" onLoad={(event) => {
          const { naturalWidth: width, naturalHeight: height } = event.currentTarget;
          onRead(validDimensions(width, height) ? { source: { width, height } } : { error: "This image exceeds the supported pixel limits." });
        }} onError={() => onRead({ error: "This image could not be opened. Try a valid JPEG, PNG, or WebP." })} />
      )}
      {(!src || entry.error) && <ImagePlus size={17} aria-hidden="true" />}
    </span>
    <strong>{entry.file.name}</strong>
  </button>;
}

export function ImageStudio({ purpose }: { purpose: StudioImageOptions["purpose"] }) {
  const [entries, setEntries] = useState<StudioEntry[]>([]);
  const [activeId, setActiveId] = useState<number>();
  const [cropOpen, setCropOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");
  const [exportSize, setExportSize] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const nextId = useRef(0);
  const face = useId();
  const active = entries.find((entry) => entry.id === activeId);
  const { file, source, crop, rotation = 0, settings = defaultResizeSettings } = active ?? {};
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
  const jpegPreview = settings.format === "image/jpeg" || (settings.format === "original" && file?.type === "image/jpeg");

  function updateEntry(id: number, fields: Partial<StudioEntry>) {
    setEntries((previous) => previous.map((entry) => entry.id === id ? { ...entry, ...fields } : entry));
  }

  function select(incoming: File[]) {
    if (!incoming.length || job.isRunning()) return;
    if (incoming.some((next) => !next.size || (!/^image\/(png|jpeg|webp)$/.test(next.type) && !/\.(png|jpe?g|webp)$/i.test(next.name)))) {
      return setError("Choose a valid JPEG, PNG, or WebP image.");
    }
    if (entries.length + incoming.length > maxStudioImages) return setError(`Add up to ${maxStudioImages} images at a time.`);
    if ([...entries.map((entry) => entry.file), ...incoming].reduce((total, item) => total + item.size, 0) > MAX_FILE_BYTES) {
      return setError("Choose up to 50 MB of images in total.");
    }
    const next = incoming.map((file): StudioEntry => ({ id: ++nextId.current, file, settings: defaultResizeSettings, rotation: 0 }));
    setEntries([...entries, ...next]);
    setActiveId(activeId ?? next[0].id);
    setError("");
    job.reset();
  }

  function removeImage() {
    if (!active) return;
    const remaining = entries.filter(({ id }) => id !== active.id);
    setEntries(remaining);
    setActiveId(remaining[0]?.id);
    setInfoOpen(false);
    setError("");
    job.reset();
  }

  function edit(fields: Partial<StudioEntry>) {
    if (!active) return;
    updateEntry(active.id, fields);
    setError("");
    job.reset();
  }

  function start(batch = false) {
    if (!active || job.isRunning()) return;
    const selected = batch ? entries : [active];
    const options: StudioImageOptions[] = [];
    for (const entry of selected) {
      try {
        options.push(getExport(entry, purpose));
      } catch (failure) {
        setActiveId(entry.id);
        setError(`${batch ? `“${entry.file.name}”: ` : ""}${failure instanceof Error ? failure.message : "Check the image settings."}`);
        return;
      }
    }
    setError("");
    setExportSize(selected.reduce((total, entry) => total + entry.file.size, 0));
    const request: ToolRequest<StudioImageOptions | StudioImageOptions[]> = { files: selected.map((entry) => entry.file), options: batch ? options : options[0] };
    job.start(createImageWorker, request);
  }

  return (
    <div className="image-studio">
      <input ref={input} aria-label="Image files" type="file" hidden accept={accept} disabled={busy} multiple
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
                  edit({
                    rotation: ((rotation + 90) % 360) as Rotation,
                    settings: { ...settings, pixelSize: { width: settings.pixelSize.height, height: settings.pixelSize.width } },
                  });
                }}><RotateCw /></Button>
              <Button type="button" variant="ghost" size="icon" aria-label="Image information" title="Image information"
                aria-expanded={infoOpen} aria-controls={face} onClick={() => setInfoOpen(!infoOpen)}><Info /></Button>
              <Button type="button" variant="ghost" size="icon" aria-label="Remove image" title="Remove image" disabled={busy}
                onClick={removeImage}><X /></Button>
            </div>}
          </div>

          <div className={`studio-stage studio-checker${dragging ? " is-dragging" : ""}`}
            onDragOver={(event) => { event.preventDefault(); if (!busy) setDragging(true); }}
            onDragLeave={(event) => { if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) setDragging(false); }}
            onDrop={(event) => {
              event.preventDefault();
              setDragging(false);
              select(Array.from(event.dataTransfer.files));
            }}>
            {!file && <div className="studio-drop">
              <span className="studio-empty-icon"><ImagePlus size={29} aria-hidden="true" /></span>
              <h3>Drop images here</h3>
              <p>JPEG, PNG, or WebP up to 50 MB total</p>
              <Button type="button" size="lg" onClick={() => input.current?.click()}><Plus /> Choose images</Button>
            </div>}
            {file && !source && <div className="studio-drop">
              <p>{active?.error ? "Preview unavailable" : "Opening image…"}</p>
              {active?.error && <Button type="button" variant="outline" onClick={removeImage}>Remove this image</Button>}
            </div>}
            {preview && source && outputCrop && visibleSize && <div className={`studio-stage-picture${jpegPreview ? " jpeg-preview" : ""}`}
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
            <Button type="button" variant="outline" disabled={busy} onClick={() => input.current?.click()}><Plus /> Add images</Button>
          </div>}
          {entries.length > 0 && <div className="studio-queue" role="group" aria-label="Selected images">
            {entries.map((entry) => <StudioThumbnail key={entry.id} entry={entry} current={entry.id === activeId} disabled={busy}
              onRead={(fields) => updateEntry(entry.id, fields)} onSelect={() => {
                setActiveId(entry.id);
                setInfoOpen(false);
                setError("");
              }} />)}
          </div>}
          {file && infoOpen && <dl id={face} className="studio-file-details">
            <div><dt>File size</dt><dd>{formatBytes(file.size)}</dd></div>
            <div><dt>File format</dt><dd>{imageFormats[file.type as keyof typeof imageFormats]?.label ?? file.name.split(".").pop()?.toUpperCase()}</dd></div>
            <div><dt>Rotation</dt><dd>{rotation}°</dd></div>
          </dl>}
        </section>

        <form className="studio-sidebar" onSubmit={(event) => { event.preventDefault(); start(); }}>
          <StudioSettings value={settings} base={base} disabled={!source || busy} purpose={purpose}
            onChange={(settings) => edit({ settings })} onCrop={() => setCropOpen(true)} />
          <div className="studio-export">
            {job.progress ? <div className="progress-block">
              <div><label htmlFor="studio-progress">{job.progress.label}</label><span>{job.progress.percent}%</span></div>
              <progress id="studio-progress" max={100} value={job.progress.percent} />
              <Button type="button" variant="outline" onClick={job.cancel}>Cancel</Button>
            </div> : <>
              <Button type="submit" size="lg" disabled={!valid}>
                {purpose === "resize" ? "Resize image" : "Export image"} <ArrowRight />
              </Button>
              {entries.length > 1 && <Button type="button" variant="outline" disabled={entries.some((entry) => !entry.source && !entry.error)}
                onClick={() => start(true)}><FileArchive /> Export all as ZIP</Button>}
            </>}
            <p><ShieldCheck size={15} aria-hidden="true" /> Processed on your device</p>
          </div>
        </form>
      </div>
      {output && !valid && <p className="error-message" role="alert">Enter dimensions up to 16,384 pixels per side and 40 megapixels total.</p>}
      {(error || active?.error || job.error) && <p className="error-message" role="alert">{error || active?.error || job.error}</p>}
      <span className="sr-only" role="status">{job.status}</span>
      {job.result && <FileResult result={job.result} sourceSize={exportSize} />}
      {cropOpen && preview && source && <CropDialog src={preview} source={source} crop={crop} rotation={rotation}
        onDismiss={() => setCropOpen(false)} onApply={(next) => {
          setCropOpen(false);
          const size = rotatedSize(next, rotation);
          const width = Number(settings.pixelSize.width);
          const pixelSize = settings.locked && width > 0
            ? { ...settings.pixelSize, height: String(Math.max(1, Math.round(width * size.height / size.width))) }
            : settings.pixelSize;
          edit({ crop: next, settings: { ...settings, pixelSize } });
        }} />}
    </div>
  );
}
