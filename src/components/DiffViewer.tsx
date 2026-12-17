"use client";

import { useMemo, useState } from "react";
import { diffLines } from "diff";
import { Check, Copy, Columns2, FileCode2, GitCompare } from "lucide-react";

interface DiffViewerProps {
  originalCode: string;
  fixedCode: string;
}

type ViewMode = "unified" | "split" | "fixed";

interface DiffRow {
  type: "added" | "removed" | "unchanged";
  oldLine?: number;
  newLine?: number;
  text: string;
}

export function DiffViewer({ originalCode, fixedCode }: DiffViewerProps) {
  const [viewMode, setViewMode] = useState<ViewMode>("unified");
  const [copied, setCopied] = useState(false);

  const rows = useMemo<DiffRow[]>(() => {
    const changes = diffLines(originalCode, fixedCode);
    const result: DiffRow[] = [];
    let oldLine = 1;
    let newLine = 1;

    for (const part of changes) {
      const lines = part.value.replace(/\n$/, "").split("\n");
      if (part.value === "") continue;

      for (const line of lines) {
        if (part.added) {
          result.push({ type: "added", newLine: newLine++, text: line });
        } else if (part.removed) {
          result.push({ type: "removed", oldLine: oldLine++, text: line });
        } else {
          result.push({
            type: "unchanged",
            oldLine: oldLine++,
            newLine: newLine++,
            text: line,
          });
        }
      }
    }
    return result;
  }, [originalCode, fixedCode]);

  const stats = useMemo(() => {
    let added = 0;
    let removed = 0;
    for (const r of rows) {
      if (r.type === "added") added++;
      if (r.type === "removed") removed++;
    }
    return { added, removed };
  }, [rows]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(fixedCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback ignored if blocked
    }
  };

  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-slate-800/90 bg-[#0b111d]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/90 bg-[#0e1626] px-3 py-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setViewMode("unified")}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition ${
              viewMode === "unified"
                ? "bg-cyan-500/20 text-cyan-200"
                : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
            }`}
          >
            <GitCompare className="h-3.5 w-3.5" />
            Unified Diff
          </button>
          <button
            type="button"
            onClick={() => setViewMode("split")}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition ${
              viewMode === "split"
                ? "bg-cyan-500/20 text-cyan-200"
                : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
            }`}
          >
            <Columns2 className="h-3.5 w-3.5" />
            Side-by-Side
          </button>
          <button
            type="button"
            onClick={() => setViewMode("fixed")}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition ${
              viewMode === "fixed"
                ? "bg-cyan-500/20 text-cyan-200"
                : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
            }`}
          >
            <FileCode2 className="h-3.5 w-3.5" />
            Fixed Code
          </button>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden font-mono text-xs sm:flex sm:items-center sm:gap-2">
            <span className="text-emerald-400">+{stats.added}</span>
            <span className="text-rose-400">-{stats.removed}</span>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 text-xs font-medium text-emerald-200 transition hover:bg-emerald-500/25"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy Fixed Code
              </>
            )}
          </button>
        </div>
      </div>

      {viewMode === "unified" && (
        <div className="max-h-[480px] overflow-auto font-mono text-xs leading-5">
          {rows.map((row, idx) => {
            const bg =
              row.type === "added"
                ? "bg-emerald-500/12 text-emerald-200"
                : row.type === "removed"
                ? "bg-rose-500/12 text-rose-200"
                : "text-slate-300";
            const prefix =
              row.type === "added" ? "+" : row.type === "removed" ? "-" : " ";
            const prefixColor =
              row.type === "added"
                ? "text-emerald-400"
                : row.type === "removed"
                ? "text-rose-400"
                : "text-slate-600";

            return (
              <div
                key={idx}
                className={`flex min-w-max px-2 py-0.5 ${bg}`}
              >
                <span className="w-9 shrink-0 select-none text-right text-slate-600">
                  {row.oldLine ?? ""}
                </span>
                <span className="w-9 shrink-0 select-none pr-2 text-right text-slate-600">
                  {row.newLine ?? ""}
                </span>
                <span className={`w-4 shrink-0 select-none ${prefixColor}`}>
                  {prefix}
                </span>
                <span className="whitespace-pre">{row.text}</span>
              </div>
            );
          })}
        </div>
      )}

      {viewMode === "split" && (
        <div className="grid max-h-[480px] grid-cols-1 divide-y divide-slate-800 overflow-auto font-mono text-xs leading-5 lg:grid-cols-2 lg:divide-x lg:divide-y-0">
          <div className="overflow-x-auto">
            <div className="border-b border-slate-800/80 bg-[#090e18] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-rose-300/80">
              Original
            </div>
            {rows
              .filter((r) => r.type !== "added")
              .map((row, idx) => (
                <div
                  key={idx}
                  className={`flex min-w-max px-2 py-0.5 ${
                    row.type === "removed"
                      ? "bg-rose-500/12 text-rose-200"
                      : "text-slate-300"
                  }`}
                >
                  <span className="w-8 shrink-0 select-none pr-2 text-right text-slate-600">
                    {row.oldLine}
                  </span>
                  <span className="whitespace-pre">{row.text}</span>
                </div>
              ))}
          </div>

          <div className="overflow-x-auto">
            <div className="border-b border-slate-800/80 bg-[#090e18] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-emerald-300/80">
              Refactored
            </div>
            {rows
              .filter((r) => r.type !== "removed")
              .map((row, idx) => (
                <div
                  key={idx}
                  className={`flex min-w-max px-2 py-0.5 ${
                    row.type === "added"
                      ? "bg-emerald-500/12 text-emerald-200"
                      : "text-slate-300"
                  }`}
                >
                  <span className="w-8 shrink-0 select-none pr-2 text-right text-slate-600">
                    {row.newLine}
                  </span>
                  <span className="whitespace-pre">{row.text}</span>
                </div>
              ))}
          </div>
        </div>
      )}

      {viewMode === "fixed" && (
        <div className="max-h-[480px] overflow-auto font-mono text-xs leading-5">
          {fixedCode.split(/\r?\n/).map((line, idx) => (
            <div key={idx} className="flex min-w-max px-2 py-0.5 text-slate-200">
              <span className="w-9 shrink-0 select-none pr-3 text-right text-slate-600">
                {idx + 1}
              </span>
              <span className="whitespace-pre">{line}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
