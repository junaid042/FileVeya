"use client";

import { useState } from "react";
import type { ImagesToPdfOptions, ToolSettingsProps } from "../processing";

export function ImagesToPdfSettings({ disabled, onSubmit }: ToolSettingsProps) {
  const [paper, setPaper] = useState<ImagesToPdfOptions["paper"]>("a4");
  const [orientation, setOrientation] = useState<ImagesToPdfOptions["orientation"]>("auto");

  return (
    <form id="tool-settings" className="settings" onSubmit={(event) => {
      event.preventDefault();
      onSubmit({ mode: "images-to-pdf", paper, orientation });
    }}>
      <fieldset disabled={disabled}>
        <legend>PDF page layout</legend>
        <div className="settings-grid">
          <label>Page size<select value={paper} onChange={(event) => setPaper(event.target.value as typeof paper)}>
            <option value="a4">A4</option><option value="letter">US Letter</option><option value="image">Match each image</option>
          </select></label>
          {paper !== "image" && <label>Orientation<select value={orientation} onChange={(event) => setOrientation(event.target.value as typeof orientation)}>
            <option value="auto">Match each image</option><option value="portrait">Portrait</option><option value="landscape">Landscape</option>
          </select></label>}
        </div>
        <p className="settings-note">Each image fills one page proportionally. A4 and US Letter have print margins.</p>
      </fieldset>
    </form>
  );
}
