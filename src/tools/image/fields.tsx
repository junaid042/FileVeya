import { imageFormats, type ImageFormat } from "../processing";

export function FormatField({ format, onChange, lossyOnly = false }: {
  format: ImageFormat;
  onChange: (format: ImageFormat) => void;
  lossyOnly?: boolean;
}) {
  return <label>Output format
    <select value={format} onChange={(event) => onChange(event.target.value as ImageFormat)}>
      {Object.entries(imageFormats).filter(([value]) => !lossyOnly || value !== "image/png").map(([value, details]) =>
        <option key={value} value={value}>{details.label}</option>)}
    </select>
  </label>;
}

export function QualityField({ quality, onChange }: { quality: number; onChange: (quality: number) => void }) {
  return <label className="quality-label"><span>Quality <output>{quality}%</output></span>
    <input type="range" min="1" max="100" value={quality} onChange={(event) => onChange(Number(event.target.value))} />
  </label>;
}
