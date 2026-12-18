"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { Crop, RotateCcw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { centerCrop, cropHandles, dragCrop, rotateCrop, rotatedSize, validCrop, type CropHandle, type CropRect, type Rotation } from "./crop";
import { StudioImage, type ImageSize } from "./studio-image";

type Point = { x: number; y: number };
type DragAction = CropHandle | "move" | "draw";
type Drag = { start: Point; crop: CropRect; action: DragAction; pointer: number };
const fields = { width: "Crop width (px)", height: "Crop height (px)", x: "Left (px)", y: "Top (px)" } as const;
const ratios = [
  ["Freeform", 0], ["Square · 1:1", 1], ["Classic · 4:3", 4 / 3], ["Photo · 3:2", 3 / 2],
  ["Wide · 16:9", 16 / 9], ["Vertical · 9:16", 9 / 16],
] as const;

export function CropDialog({ src, source, crop, rotation, onDismiss, onApply }: {
  src: string;
  source: ImageSize;
  crop?: CropRect;
  rotation: Rotation;
  onDismiss: () => void;
  onApply: (crop: CropRect) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const drag = useRef<Drag | null>(null);
  const heading = useId();
  const description = useId();
  const original = { x: 0, y: 0, ...source };
  const bounds = rotatedSize(original, rotation);
  const full = { x: 0, y: 0, ...bounds };
  const [draft, setDraft] = useState<CropRect>(() => rotateCrop(crop ?? original, source, rotation));
  const [overrides, setOverrides] = useState<Partial<Record<keyof CropRect, string>>>({});
  const [ratio, setRatio] = useState(0);
  const valid = validCrop(draft, bounds.width, bounds.height) && Object.values(overrides).every((value) => value !== "");

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => { element?.close(); };
  }, []);

  function update(next: CropRect) {
    setDraft(next);
    setOverrides({});
  }

  function point(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    return {
      x: Math.round(Math.max(0, Math.min(1, (event.clientX - box.left) / box.width)) * bounds.width),
      y: Math.round(Math.max(0, Math.min(1, (event.clientY - box.top) / box.height)) * bounds.height),
    };
  }

  function dragSelection(event: PointerEvent<HTMLDivElement>) {
    const active = drag.current;
    if (!active || active.pointer !== event.pointerId) return;
    const end = point(event);
    const delta = { x: end.x - active.start.x, y: end.y - active.start.y };
    if (active.action !== "draw") {
      update(dragCrop(active.crop, bounds, active.action, delta, ratio || undefined));
      return;
    }
    if (!delta.x || !delta.y) return;
    const rect = { x: Math.min(end.x, active.start.x), y: Math.min(end.y, active.start.y), width: Math.abs(delta.x), height: Math.abs(delta.y) };
    update(ratio ? centerCrop(rect, ratio) : rect);
  }

  function close() {
    dialog.current?.close();
    onDismiss();
  }

  const limits = { x: bounds.width - 1, y: bounds.height - 1, width: bounds.width, height: bounds.height };
  const cropStyle = {
    left: `${draft.x / bounds.width * 100}%`, top: `${draft.y / bounds.height * 100}%`,
    width: `${draft.width / bounds.width * 100}%`, height: `${draft.height / bounds.height * 100}%`,
  };

  return (
    <dialog ref={dialog} className="studio-dialog" aria-labelledby={heading} aria-describedby={description}
      onCancel={(event) => { event.preventDefault(); close(); }}>
      <header className="studio-dialog-head">
        <div className="studio-dialog-title">
          <span className="studio-panel-icon"><Crop size={19} aria-hidden="true" /></span>
          <div><h2 id={heading}>Crop image</h2><p id={description}>Drag the frame or enter precise pixel values.</p></div>
        </div>
        <Button type="button" variant="ghost" size="icon" aria-label="Close crop editor" onClick={close}><X /></Button>
      </header>
      <form className="studio-crop-layout" onSubmit={(event) => {
        event.preventDefault();
        if (!valid) return;
        dialog.current?.close();
        onApply(rotateCrop(draft, bounds, ((360 - rotation) % 360) as Rotation));
      }}>
        <div className="studio-crop-stage studio-checker">
          <div className="studio-crop-interaction" aria-hidden="true"
            style={{
              width: `min(100%, ${460 * bounds.width / bounds.height}px)`,
              "--mobile-crop-width": `min(100%, ${245 * bounds.width / bounds.height}px)`,
            } as CSSProperties}
            onPointerDown={(event) => {
              if (event.button !== 0 || !event.isPrimary) return;
              const action = (event.target as HTMLElement).closest<HTMLElement>("[data-crop-action]")?.dataset.cropAction as DragAction | undefined;
              drag.current = { start: point(event), crop: valid ? draft : full, action: action ?? "draw", pointer: event.pointerId };
              event.currentTarget.setPointerCapture(event.pointerId);
            }} onPointerMove={dragSelection}
            onPointerUp={(event) => { dragSelection(event); drag.current = null; }}
            onLostPointerCapture={() => { drag.current = null; }}>
            <StudioImage src={src} source={source} crop={original} rotation={rotation} output={bounds} alt="" />
            {valid && <>
              <div className="studio-crop-mask"><div style={cropStyle} /></div>
              <div className="studio-crop-box" style={cropStyle} data-crop-action="move">
                {cropHandles.map((handle) => <span key={handle} className={`studio-crop-handle handle-${handle}`} data-crop-action={handle} />)}
              </div>
            </>}
          </div>
        </div>
        <div className="studio-crop-controls">
          <h3>Crop frame</h3>
          <label>Aspect ratio<select value={ratio} onChange={(event) => {
            const value = Number(event.target.value);
            setRatio(value);
            const area = valid ? draft : full;
            update(value ? centerCrop(area, value) : area);
          }}>
            {ratios.map(([label, value]) => <option key={label} value={value}>{label}</option>)}
          </select></label>
          <div className="studio-fields">
            {(Object.keys(fields) as (keyof CropRect)[]).map((key) => (
              <label key={key}>{fields[key]}<input type="number" required
                min={key === "x" || key === "y" ? 0 : 1} max={limits[key]}
                value={overrides[key] ?? draft[key]} onChange={(event) => {
                  const value = event.target.value;
                  const next = { ...draft, [key]: Number(value) };
                  if (ratio && key === "width") next.height = Math.max(1, Math.round(next.width / ratio));
                  if (ratio && key === "height") next.width = Math.max(1, Math.round(next.height * ratio));
                  setDraft(next);
                  setOverrides({ [key]: value });
                }} /></label>
            ))}
          </div>
          {!valid && <p className="error-message">Keep the crop frame inside the image.</p>}
          <Button type="button" variant="ghost" className="studio-crop-reset" onClick={() => {
            setRatio(0);
            update(full);
          }}><RotateCcw /> Reset crop</Button>
        </div>
        <footer className="studio-dialog-foot">
          <span>{valid ? `${draft.width} × ${draft.height} px selected` : "Adjust the crop frame"}</span>
          <div><Button type="button" variant="outline" onClick={close}>Cancel</Button>
            <Button type="submit" disabled={!valid}><Crop /> Apply crop</Button></div>
        </footer>
      </form>
    </dialog>
  );
}
