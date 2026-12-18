"use client";

import { useState } from "react";
import { imageFormats, validDimensions, type ImageFormat, type ImageOptions } from "../processing";

export function ImageSettings({ compress, dimensions, disabled, onSubmit }: {
  compress: boolean;
  dimensions?: { width: number; height: number };
  disabled: boolean;
  onSubmit: (options: ImageOptions) => void;
}) {
  const [format, setFormat] = useState<ImageFormat>("image/webp");
  const [mode, setMode] = useState<"dimensions" | "target">("dimensions");
  const [quality, setQuality] = useState(75);
  const [width, setWidth] = useState<string>();
  const [height, setHeight] = useState<string>();
  const [locked, setLocked] = useState(true);
  const [target, setTarget] = useState("250");
  const [error, setError] = useState("");
  const ratio = dimensions ? dimensions.width / dimensions.height : undefined;
  const currentWidth = width ?? dimensions?.width ?? "";
  const currentHeight = height ?? dimensions?.height ?? "";

  function updateDimension(value: string, axis: "width" | "height") {
    setError("");
    if (axis === "width") setWidth(value);
    else setHeight(value);
    if (!locked || !ratio || !value || Number(value) <= 0) return;
    const other = String(Math.max(1, Math.round(axis === "width" ? Number(value) / ratio : Number(value) * ratio)));
    if (axis === "width") setHeight(other);
    else setWidth(other);
  }

  return (
    <form id="image-settings" className="settings" onSubmit={(event) => {
      event.preventDefault();
      setError("");
      if (compress) onSubmit({ mode: "quality", quality: quality / 100, format });
      else if (mode === "target") onSubmit({ mode, bytes: Math.floor(Number(target) * 1024), format });
      else if (validDimensions(Number(currentWidth), Number(currentHeight))) {
        onSubmit({ mode, width: Number(currentWidth), height: Number(currentHeight), format });
      } else setError("Enter dimensions up to 16,384 pixels per side and 40 megapixels total.");
    }}>
      <fieldset disabled={disabled}>
        <legend>Output settings</legend>
        <div className="settings-grid">
          <label>Output format
            <select value={format} onChange={(event) => setFormat(event.target.value as ImageFormat)}>
              {Object.entries(imageFormats).filter(([value]) => !compress || value !== "image/png").map(([value, details]) =>
                <option key={value} value={value}>{details.label}</option>)}
            </select>
          </label>
          {compress ? (
            <label className="quality-label"><span>Quality <output>{quality}%</output></span>
              <input type="range" min="1" max="100" value={quality} onChange={(event) => setQuality(Number(event.target.value))} />
            </label>
          ) : (
            <label>Resize by
              <select value={mode} onChange={(event) => { setError(""); setMode(event.target.value as typeof mode); }}>
                <option value="dimensions">Dimensions</option><option value="target">Target file size</option>
              </select>
            </label>
          )}
          {!compress && mode === "dimensions" && <>
            <label>Width (px)<input type="number" value={currentWidth} min={1} max={16384} required onChange={(event) => updateDimension(event.target.value, "width")} /></label>
            <label>Height (px)<input type="number" value={currentHeight} min={1} max={16384} required onChange={(event) => updateDimension(event.target.value, "height")} /></label>
            <label className="check-label"><input type="checkbox" checked={locked} disabled={!ratio} onChange={(event) => {
              setLocked(event.target.checked);
              if (event.target.checked && ratio && Number(currentWidth) > 0) {
                setHeight(String(Math.max(1, Math.round(Number(currentWidth) / ratio))));
              }
            }} /> Keep aspect ratio</label>
          </>}
          {!compress && mode === "target" &&
            <label>Maximum file size (KB)<input type="number" min={1} max={102400} step="any" required value={target}
              onChange={(event) => setTarget(event.target.value)} /></label>}
        </div>
        {format === "image/jpeg" && <p className="settings-note">JPEG fills transparent areas with white.</p>}
        {error && <p className="error-message" role="alert">{error}</p>}
      </fieldset>
    </form>
  );
}
