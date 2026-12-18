import { mergePdfs } from "./process";
import { runJob } from "../worker-job";

self.onmessage = ({ data }: MessageEvent<File[]>) => void runJob((progress) => mergePdfs(data, progress));
