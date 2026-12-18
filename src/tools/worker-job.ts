import type { ProcessResult, Progress, WorkerReply } from "./processing";

export async function runJob(process: (progress: Progress) => Promise<ProcessResult>) {
  const send = (reply: WorkerReply) => self.postMessage(reply);
  try {
    const result = await process((percent, label) => send({ type: "progress", percent, label }));
    send({ type: "done", result });
  } catch (error) {
    send({ type: "error", message: error instanceof Error ? error.message : "Processing failed. Try another file." });
  }
}
