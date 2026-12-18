"use client";

import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, ExternalLink } from "lucide-react";
import { useObjectUrl } from "@/components/file-preview";
import { Button } from "@/components/ui/button";
import type { ToolSettingsProps } from "../processing";
import { createPdfPageWorker } from "./create-worker";
import { parsePageOrder } from "./page-selection";

const visiblePages = 12;
type Inspection = { pages: number } | { error: string };

function readOrder(selection: string, pageCount: number) {
  if (!pageCount) return {};
  try {
    return { order: parsePageOrder(selection, pageCount) };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Enter a valid page order." };
  }
}

export function ReorderSettings({ file, disabled, onSubmit }: ToolSettingsProps) {
  const [info, setInfo] = useState<Inspection>();
  const [customOrder, setCustomOrder] = useState<string>();
  const [offset, setOffset] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const preview = useObjectUrl(file);
  const pageCount = info && "pages" in info ? info.pages : 0;
  const originalOrder = pageCount > 1 ? `1-${pageCount}` : "1";
  const selection = customOrder ?? (pageCount ? originalOrder : "");
  const { order, error } = readOrder(selection, pageCount);

  useEffect(() => {
    let worker: Worker | undefined;
    const failure = () => setInfo({ error: "The browser could not read the PDF page count." });
    try {
      worker = createPdfPageWorker();
      worker.onmessage = ({ data }: MessageEvent<Inspection>) => {
        worker?.terminate();
        setInfo(data);
      };
      worker.onerror = () => { worker?.terminate(); failure(); };
      worker.postMessage({ inspect: file });
    } catch {
      worker?.terminate();
      queueMicrotask(failure);
    }
    return () => worker?.terminate();
  }, [file]);

  function move(index: number, step: number) {
    if (!order) return;
    const next = [...order];
    const destination = index + step;
    [next[index], next[destination]] = [next[destination], next[index]];
    setCustomOrder(next.map((page) => page + 1).join(", "));
    setOffset(Math.floor(destination / visiblePages) * visiblePages);
    setAnnouncement(`Page ${next[destination] + 1} moved to position ${destination + 1}.`);
  }

  return (
    <form id="tool-settings" className="settings" onSubmit={(event) => {
      event.preventDefault();
      setSubmitted(true);
      if (order && !disabled) onSubmit({ mode: "reorder", pages: selection });
    }}>
      <fieldset disabled={disabled || !pageCount}>
        <legend>Page order</legend>
        {!info && <p className="settings-note" role="status">Reading PDF page count…</p>}
        {info && "error" in info && <p className="error-message" role="alert">{info.error}</p>}
        {pageCount > 0 && <>
          <label>Page sequence
            <input type="text" value={selection} aria-describedby="order-help" onChange={(event) => {
              setCustomOrder(event.target.value);
              setOffset(0);
              setSubmitted(false);
            }} />
          </label>
          <p className="settings-note" id="order-help">Use the arrows or enter all {pageCount} pages once, with commas or ascending ranges.</p>
          {submitted && error && <p className="error-message" role="alert">{error}</p>}
          {order && <>
            <ol className="file-list page-order-list" start={offset + 1}>
              {order.slice(offset, offset + visiblePages).map((page, position) => {
                const index = offset + position;
                return <li key={page} className="file-row">
                  <span className="file-thumb" aria-label={`Position ${index + 1}`}>{index + 1}</span>
                  <span className="file-label">
                    {preview ? <a className="page-preview-link" href={`${preview}#page=${page + 1}`} target="_blank" rel="noreferrer"
                      aria-label={`Preview page ${page + 1} (opens in new tab)`}>
                      Page {page + 1} <ExternalLink size={13} aria-hidden="true" />
                    </a> : <strong>Page {page + 1}</strong>}
                  </span>
                  <div className="file-actions">
                    <Button type="button" variant="ghost" size="icon" disabled={index === 0} aria-label={`Move page ${page + 1} up`} onClick={() => move(index, -1)}><ArrowUp /></Button>
                    <Button type="button" variant="ghost" size="icon" disabled={index === pageCount - 1} aria-label={`Move page ${page + 1} down`} onClick={() => move(index, 1)}><ArrowDown /></Button>
                  </div>
                </li>;
              })}
            </ol>
            {pageCount > visiblePages && <div className="page-order-nav">
              <Button type="button" variant="outline" disabled={!offset} onClick={() => setOffset(offset - visiblePages)}>Previous</Button>
              <span>{offset + 1}–{Math.min(offset + visiblePages, pageCount)} of {pageCount}</span>
              <Button type="button" variant="outline" disabled={offset + visiblePages >= pageCount} onClick={() => setOffset(offset + visiblePages)}>Next</Button>
            </div>}
          </>}
          <Button type="button" variant="ghost" className="order-reset" disabled={customOrder === undefined} onClick={() => {
            setCustomOrder(undefined);
            setOffset(0);
            setSubmitted(false);
            setAnnouncement("Original page order restored.");
          }}>Reset order</Button>
          <span className="sr-only" role="status">{announcement}</span>
        </>}
      </fieldset>
    </form>
  );
}
