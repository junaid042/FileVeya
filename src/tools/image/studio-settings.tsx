"use client";

import { Crop, LockKeyhole, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { imageFormats, scaledDimensions, type StudioImageOptions } from "../processing";
import type { ImageSize } from "./studio-image";

const presets = {
  square: { label: "Square post", width: 1080, height: 1080 },
  portrait: { label: "Portrait post", width: 1080, height: 1350 },
  story: { label: "Story / vertical video", width: 1080, height: 1920 },
  video: { label: "Video thumbnail", width: 1280, height: 720 },
  landscape: { label: "Landscape post", width: 1200, height: 630 },
};
const modes = { pixels: "Pixels", percent: "Percentage", preset: "Social presets" } as const;

export type ResizeSettings = {
  mode: keyof typeof modes;
  pixelSize: { width?: string; height?: string };
  locked: boolean;
  percent: string;
  preset: keyof typeof presets;
  format: StudioImageOptions["format"];
  limit: string;
  unit: "KB" | "MB";
};

export const defaultResizeSettings: ResizeSettings = {
  mode: "pixels", pixelSize: {}, locked: true, percent: "100", preset: "square", format: "original", limit: "", unit: "KB",
};

export function outputSize(settings: ResizeSettings, base: ImageSize): ImageSize {
  if (settings.mode === "preset") return presets[settings.preset];
  if (settings.mode === "percent") {
    const scale = Number(settings.percent) / 100;
    return Number.isFinite(scale) && scale > 0 && scale <= 10
      ? scaledDimensions(base.width, base.height, scale) : { width: 0, height: 0 };
  }
  return { width: Number(settings.pixelSize.width ?? base.width), height: Number(settings.pixelSize.height ?? base.height) };
}

export function StudioSettings({ value, base, disabled, purpose, onChange, onCrop }: {
  value: ResizeSettings;
  base?: ImageSize;
  disabled: boolean;
  purpose: StudioImageOptions["purpose"];
  onChange: (settings: ResizeSettings) => void;
  onCrop: () => void;
}) {
  const size = value.pixelSize;
  const width = size.width ?? base?.width ?? "";
  const height = size.height ?? base?.height ?? "";
  const ratio = base ? base.width / base.height : 1;

  function dimension(input: string, axis: "width" | "height") {
    const next = { ...size, [axis]: input };
    if (value.locked && Number(input) > 0) {
      if (axis === "width") next.height = String(Math.max(1, Math.round(Number(input) / ratio)));
      else next.width = String(Math.max(1, Math.round(Number(input) * ratio)));
    }
    onChange({ ...value, pixelSize: next });
  }

  return <>
    <section className="studio-settings-section">
      <div className="studio-section-heading">
        <span className="studio-panel-icon"><SlidersHorizontal size={18} aria-hidden="true" /></span>
        <h2>{purpose === "resize" ? "Resize settings" : "Image edits"}</h2>
      </div>
      {purpose === "resize" ? <fieldset disabled={disabled} className="studio-settings-fields">
        <div className="studio-modes" role="group" aria-label="Resize method">
          {(Object.entries(modes) as [ResizeSettings["mode"], string][]).map(([mode, label]) => (
            <button key={mode} type="button" aria-pressed={value.mode === mode} onClick={() => onChange({ ...value, mode })}>{label}</button>
          ))}
        </div>
        {value.mode === "pixels" && <>
          <div className="studio-fields">
            <label>Width (px)<input type="number" min="1" max="16384" required value={width} placeholder="Width" onChange={(event) => dimension(event.target.value, "width")} /></label>
            <label>Height (px)<input type="number" min="1" max="16384" required value={height} placeholder="Height" onChange={(event) => dimension(event.target.value, "height")} /></label>
          </div>
          <label className="studio-lock"><input type="checkbox" checked={value.locked} onChange={(event) => {
            const locked = event.target.checked;
            const pixelSize = locked && Number(width) > 0
              ? { width: String(width), height: String(Math.max(1, Math.round(Number(width) / ratio))) } : size;
            onChange({ ...value, locked, pixelSize });
          }} /><LockKeyhole size={14} aria-hidden="true" /> Lock aspect ratio</label>
        </>}
        {value.mode === "percent" && <label>Scale (%)<input type="number" min="1" max="1000" step="any" required value={value.percent}
          onChange={(event) => onChange({ ...value, percent: event.target.value })} /></label>}
        {value.mode === "preset" && <>
          <label>Social preset<select value={value.preset} onChange={(event) => onChange({ ...value, preset: event.target.value as ResizeSettings["preset"] })}>
            {Object.entries(presets).map(([key, preset]) => <option key={key} value={key}>{preset.label} · {preset.width} × {preset.height}</option>)}
          </select></label>
          <p className="studio-note">Presets center-crop to fit without stretching.</p>
        </>}
      </fieldset> : <Button type="button" variant="outline" disabled={disabled} onClick={onCrop}><Crop /> Open crop editor</Button>}
    </section>

    <section className="studio-settings-section">
      <h2>Export settings</h2>
      <fieldset disabled={disabled} className="studio-settings-fields">
        <label>Output format<select value={value.format} onChange={(event) => onChange({ ...value, format: event.target.value as ResizeSettings["format"] })}>
          <option value="original">Original format</option>
          {Object.entries(imageFormats).map(([format, details]) => <option key={format} value={format}>{details.label}</option>)}
        </select></label>
        <div className="studio-size-fields">
          <label>Maximum file size<input type="number" min="0.001" step="any" placeholder="Optional" value={value.limit}
            onChange={(event) => onChange({ ...value, limit: event.target.value })} /></label>
          <label>Unit<select value={value.unit} onChange={(event) => onChange({ ...value, unit: event.target.value as ResizeSettings["unit"] })}>
            <option>KB</option><option>MB</option>
          </select></label>
        </div>
        {value.limit && <p className="studio-note">The export may use smaller dimensions to fit the file limit.</p>}
        {value.format === "image/jpeg" && <p className="studio-note">JPEG fills transparent areas with white.</p>}
      </fieldset>
    </section>
  </>;
}
