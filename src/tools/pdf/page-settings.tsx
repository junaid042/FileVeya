"use client";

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
