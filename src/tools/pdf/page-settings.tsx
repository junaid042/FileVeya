"use client";

import { useState } from "react";
import type { ToolSettingsProps } from "../processing";

export function ExtractSettings({ disabled, onSubmit }: ToolSettingsProps) {
  return (
    <form id="tool-settings" className="settings" onSubmit={(event) => {
      event.preventDefault();
      onSubmit({ mode: "extract", pages: String(new FormData(event.currentTarget).get("pages")) });
    }}>
      <fieldset disabled={disabled}>
        <legend>Page selection</legend>
        <div className="settings-grid">
          <label>Pages to extract<input name="pages" type="text" placeholder="2, 4-6" required aria-describedby="extract-help" /></label>
        </div>
        <p className="settings-note" id="extract-help">Enter page numbers and ranges. The new PDF follows the order you enter.</p>
      </fieldset>
    </form>
  );
}

export function SplitSettings({ disabled, onSubmit }: ToolSettingsProps) {
  const [by, setBy] = useState<"count" | "ranges">("count");
  return (
    <form id="tool-settings" className="settings" onSubmit={(event) => {
      event.preventDefault();
      const values = new FormData(event.currentTarget);
      if (by === "count") onSubmit({ mode: "split", by, size: Number(values.get("size")) });
      else onSubmit({ mode: "split", by, pages: String(values.get("pages")) });
    }}>
      <fieldset disabled={disabled}>
        <legend>Split settings</legend>
        <div className="settings-grid">
          <label>Split by<select value={by} onChange={(event) => setBy(event.target.value as typeof by)}>
            <option value="count">Pages per file</option><option value="ranges">Custom ranges</option>
          </select></label>
          {by === "count" ? <label>Pages per PDF<input name="size" type="number" min="1" defaultValue="1" required /></label>
            : <label>Page ranges<input name="pages" type="text" placeholder="1-3, 4-7, 8" required aria-describedby="split-help" /></label>}
        </div>
        <p className="settings-note" id="split-help">
          {by === "ranges" ? "Each comma-separated range becomes a PDF. " : ""}Download the files together in a ZIP.
        </p>
      </fieldset>
    </form>
  );
}
