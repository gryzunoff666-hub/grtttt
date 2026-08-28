import { useState } from "react";
import { Highlight } from "../lib/highlight";
import type { Artifact } from "../data/artifacts";

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
  }
}

export function CopyButton({ text, compact = false }: { text: string; compact?: boolean }) {
  const [copied, setCopied] = useState(false);

  const onCopy = async () => {
    await copyText(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <button type="button" className={`copy-btn ${copied ? "copy-done" : ""} ${compact ? "copy-compact" : ""}`} onClick={onCopy}>
      {copied ? (
        <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m4.5 12.5 5 5 10-11" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="9" y="9" width="12" height="12" rx="2.5" />
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
        </svg>
      )}
      {copied ? "Скопировано" : "Копировать"}
    </button>
  );
}

export function DownloadButton({ filename, code }: { filename: string; code: string }) {
  const onDownload = () => {
    const blob = new Blob([code], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <button type="button" className="btn btn-ghost btn-sm" onClick={onDownload}>
      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 3v11m0 0 4-4m-4 4-4-4" />
        <path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
      </svg>
      Скачать {filename}
    </button>
  );
}

export default function CodeBlock({ artifact }: { artifact: Artifact }) {
  const lineCount = artifact.code.trimEnd().split("\n").length;
  const sizeKb = (new Blob([artifact.code]).size / 1024).toFixed(1);

  return (
    <div className="codebox">
      <div className="codebox-head">
        <span className="codebox-file">
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="text-kelp-400">
            <path d="M13 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-7-5Z" />
            <path d="M13 3v5h5" />
          </svg>
          {artifact.filename}
        </span>
        <span className="lang-badge">{artifact.lang === "python" ? "python 3" : artifact.lang === "ini" ? "конфиг" : "bash"}</span>
        <span className="codebox-meta">
          {lineCount} строк · {sizeKb} КБ
        </span>
        <span className="ml-auto flex items-center gap-2">
          <DownloadButton filename={artifact.id === "env" ? "env.example" : artifact.filename.split(" ")[0]} code={artifact.code} />
          <CopyButton text={artifact.code} />
        </span>
      </div>
      <div className="codebox-body">
        <pre>
          <code>
            <Highlight code={artifact.code} lang={artifact.lang} />
          </code>
        </pre>
      </div>
      <div className="codebox-note">{artifact.note}</div>
    </div>
  );
}
