import { mergePdfs } from "./process";
import { runJob } from "../worker-job";
import type { ToolRequest } from "../processing";

self.onmessage = ({ data }: MessageEvent<ToolRequest<undefined>>) => void runJob((progress) => mergePdfs(data.files, progress));
