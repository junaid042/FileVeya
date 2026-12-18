"use client";

import { useState } from "react";
import type { ImageFormat, ToolSettingsProps } from "../processing";
import { FormatField, QualityField } from "./fields";

export function ConvertSettings({ disabled, onSubmit }: ToolSettingsProps) {
  const [format, setFormat] = useState<ImageFormat>("image/webp");
  const [quality, setQuality] = useState(92);
  return (
    <form id="tool-settings" className="settings" onSubmit={(event) => {
      event.preventDefault();
      onSubmit({ mode: "convert", format, quality: quality / 100 });
    }}>
      <fieldset disabled={disabled}>
        <legend>Conversion settings</legend>
        <div className="settings-grid">
          <FormatField format={format} onChange={setFormat} />
          {format !== "image/png" && <QualityField quality={quality} onChange={setQuality} />}
        </div>
        {format === "image/jpeg" && <p className="settings-note">JPEG fills transparent areas with white.</p>}
      </fieldset>
    </form>
  );
}
