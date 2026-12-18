export function createPdfPageWorker() {
  return new Worker(new URL("./worker.ts", import.meta.url));
}
