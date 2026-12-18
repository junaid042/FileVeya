import { Zip, ZipPassThrough } from "fflate";

export function createZipArchive() {
  const chunks: BlobPart[] = [];
  const zip = new Zip((error, chunk) => {
    if (error) throw error;
    chunks.push(chunk);
  });
  return {
    add(name: string, bytes: Uint8Array<ArrayBuffer>) {
      const entry = new ZipPassThrough(name);
      zip.add(entry);
      entry.push(bytes, true);
    },
    finish() {
      zip.end();
      return new Blob(chunks, { type: "application/zip" });
    },
    terminate: () => zip.terminate(),
  };
}
