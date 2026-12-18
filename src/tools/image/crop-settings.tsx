"use client";

import { useRef, useState, type PointerEvent } from "react";
import { useObjectUrl } from "@/components/file-preview";
import { Button } from "@/components/ui/button";
import type { ImageFormat, ToolSettingsProps } from "../processing";
import { rotatedSize, rotations, validCrop, type CropRect, type Rotation } from "./crop";
import { FormatField } from "./fields";

const fields = { x: "Left (px)", y: "Top (px)", width: "Crop width (px)", height: "Crop height (px)" } as const;
type Point = { x: number; y: number };

export function CropSettings({ file, dimensions, disabled, onSubmit }: ToolSettingsProps) {
  const preview = useObjectUrl(file);
  const start = useRef<Point | null>(null);
  const [selection, setSelection] = useState<Partial<Record<keyof CropRect, string>>>({});
  const [rotation, setRotation] = useState<Rotation>(0);
  const [format, setFormat] = useState<ImageFormat>("image/png");
  const [error, setError] = useState("");
  const width = dimensions?.width ?? 0;
  const height = dimensions?.height ?? 0;
  const x = Number(selection.x ?? 0);
  const y = Number(selection.y ?? 0);
  const values = { x: selection.x ?? 0, y: selection.y ?? 0, width: selection.width ?? Math.max(0, width - x), height: selection.height ?? Math.max(0, height - y) };
  const crop = { x, y, width: Number(values.width), height: Number(values.height) };
  const valid = validCrop(crop, width, height);
  const output = rotatedSize(crop, rotation);

  function position(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    return {
      x: Math.round(Math.max(0, Math.min(1, (event.clientX - box.left) / box.width)) * width),
      y: Math.round(Math.max(0, Math.min(1, (event.clientY - box.top) / box.height)) * height),
    };
  }

  function updateSelection(event: PointerEvent<HTMLDivElement>) {
    if (!start.current || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const end = position(event);
    const cropWidth = Math.abs(end.x - start.current.x);
    const cropHeight = Math.abs(end.y - start.current.y);
    if (cropWidth && cropHeight) {
      setSelection({
        x: String(Math.min(start.current.x, end.x)), y: String(Math.min(start.current.y, end.y)),
        width: String(cropWidth), height: String(cropHeight),
      });
      setError("");
    }
  }

  return (
    <form id="tool-settings" className="settings" onSubmit={(event) => {
      event.preventDefault();
      if (!valid || Object.values(values).some((value) => value === "")) {
        setError("Choose a crop area within the image bounds.");
        return;
      }
      onSubmit({ mode: "crop-rotate", crop, rotation, format });
    }}>
      <fieldset disabled={disabled}>
        <legend>Crop and rotation</legend>
        {preview && dimensions && <>
          <p className="settings-note">Drag over the image or enter the crop coordinates below. Rotation is applied after cropping.</p>
          <div className="crop-preview-area">
            <div className="crop-preview" aria-hidden="true"
              onPointerDown={(event) => {
                if (disabled || event.button !== 0 || !event.isPrimary) return;
                start.current = position(event);
                event.currentTarget.setPointerCapture(event.pointerId);
              }}
              onPointerMove={updateSelection}
              onPointerUp={(event) => { updateSelection(event); start.current = null; }}
              onLostPointerCapture={() => { start.current = null; }}>
              {/* eslint-disable-next-line @next/next/no-img-element -- Local blob preview. */}
              <img src={preview} alt="" draggable={false} />
              {valid && <span style={{
                left: `${crop.x / width * 100}%`, top: `${crop.y / height * 100}%`,
                width: `${crop.width / width * 100}%`, height: `${crop.height / height * 100}%`,
              }} />}
            </div>
          </div>
        </>}
        <div className="settings-grid">
          {(Object.keys(fields) as (keyof CropRect)[]).map((key) => (
            <label key={key}>{fields[key]}<input type="number" required min={key === "x" || key === "y" ? 0 : 1}
              value={values[key]} disabled={!dimensions} onChange={(event) => {
                setSelection({ ...selection, [key]: event.target.value });
                setError("");
              }} /></label>
          ))}
          <label>Rotation<select value={rotation} onChange={(event) => setRotation(Number(event.target.value) as Rotation)}>
            <option value={0}>None</option>
            {rotations.slice(1).map((angle) => <option key={angle} value={angle}>{angle}° clockwise</option>)}
          </select></label>
          <FormatField format={format} onChange={setFormat} />
        </div>
        {valid && <p className="settings-note">Output dimensions {output.width} × {output.height} px</p>}
        {format === "image/jpeg" && <p className="settings-note">JPEG fills transparent areas with white.</p>}
        {error && <p className="error-message" role="alert">{error}</p>}
        {dimensions && <Button type="button" variant="ghost" className="order-reset" onClick={() => {
          setSelection({});
          setRotation(0);
          setError("");
        }}>Reset crop and rotation</Button>}
      </fieldset>
    </form>
  );
}
