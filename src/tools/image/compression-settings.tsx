"use client";

import { useState } from "react";
import type { ImageFormat, ToolSettingsProps } from "../processing";
import { FormatField, QualityField } from "./fields";

export function CompressionSettings({ disabled, onSubmit }: ToolSettingsProps) {
  const [format, setFormat] = useState<ImageFormat>("image/webp");
  const [quality, setQuality] = useState(75);
  return (
    <form id="tool-settings" className="settings" onSubmit={(event) => {
      event.preventDefault();
      onSubmit({ mode: "quality", quality: quality / 100, format });
    }}>
      <fieldset disabled={disabled}>
        <legend>Output settings</legend>
        <div className="settings-grid">
          <FormatField format={format} onChange={setFormat} lossyOnly />
          <QualityField quality={quality} onChange={setQuality} />
        </div>
        {format === "image/jpeg" && <p className="settings-note">JPEG fills transparent areas with white.</p>}
      </fieldset>
    </form>
  );
}
