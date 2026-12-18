"use client";

import type { ToolSettingsProps } from "../processing";

export function MetadataSettings({ disabled, onSubmit }: ToolSettingsProps) {
  return (
    <form id="tool-settings" className="settings" onSubmit={(event) => {
      event.preventDefault();
      if (!disabled) onSubmit({ mode: "strip-metadata" });
    }}>
      <p className="settings-note">The browser re-encodes the image in its original format and keeps its displayed orientation. The file size and image quality can change.</p>
    </form>
  );
}
