"use client";

import { useEffect, useRef, useState } from "react";
import type { ProcessResult, WorkerReply } from "./processing";

export function useBrowserJob() {
  const workerRef = useRef<Worker | null>(null);
  const [progress, setProgress] = useState<{ percent: number; label: string }>();
  const [result, setResult] = useState<ProcessResult>();
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  useEffect(() => () => workerRef.current?.terminate(), []);

  function stop() {
    workerRef.current?.terminate();
    workerRef.current = null;
    setProgress(undefined);
  }

  function reset() {
    setResult(undefined);
    setError("");
    setStatus("");
  }

  function cancel() {
    stop();
    setStatus("Processing canceled.");
  }

  function start<Options>(createWorker: () => Worker, request: Options) {
    if (workerRef.current) return;
    reset();
    try {
      const worker = createWorker();
      workerRef.current = worker;
      setProgress({ percent: 0, label: "Starting" });
      const fail = (message: string) => {
        if (workerRef.current !== worker) return;
        stop();
        setError(message);
      };
      worker.onerror = () => fail("Processing stopped unexpectedly. Try a smaller file or reload the page.");
      worker.onmessageerror = () => fail("The browser could not open the processing result.");
      worker.onmessage = ({ data }: MessageEvent<WorkerReply>) => {
        if (workerRef.current !== worker) return;
        if (data.type === "progress") setProgress(data);
        if (data.type === "error") fail(data.message);
        if (data.type === "done") {
          stop();
          setResult(data.result);
          setStatus("Processing complete. Your download is ready.");
        }
      };
      worker.postMessage(request);
    } catch {
      stop();
      setError("Could not start the browser worker. Reload the page and try again.");
    }
  }

  return { progress, result, error, status, start, reset, cancel, isRunning: () => Boolean(workerRef.current) };
}
