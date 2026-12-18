import type { CropRect, Rotation } from "./crop";

export type ImageSize = { width: number; height: number };

export function StudioImage({ src, source, crop, rotation, output, alt }: {
  src: string;
  source: ImageSize;
  crop: CropRect;
  rotation: Rotation;
  output: ImageSize;
  alt: string;
}) {
  const sideways = rotation === 90 || rotation === 270;
  return (
    <div className="studio-image" style={{ aspectRatio: `${output.width} / ${output.height}` }}>
      <div className="studio-image-plane" style={{
        width: sideways ? `${output.height / output.width * 100}%` : "100%",
        height: sideways ? `${output.width / output.height * 100}%` : "100%",
        transform: `translate(-50%, -50%) rotate(${rotation}deg)`,
      }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- Previews use local blob URLs. */}
        <img src={src} alt={alt} draggable={false} style={{
          width: `${source.width / crop.width * 100}%`, height: `${source.height / crop.height * 100}%`,
          left: `${-crop.x / crop.width * 100}%`, top: `${-crop.y / crop.height * 100}%`,
        }} />
      </div>
    </div>
  );
}
