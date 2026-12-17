"use client";

import { Clock, Download, History, Trash2, X } from "lucide-react";
import { getLanguageConfig } from "@/lib/languages";
import type { ReviewHistoryItem } from "@/types/review";

interface HistoryDrawerProps {
  isOpen: boolean;
  items: ReviewHistoryItem[];
  onClose: () => void;
  onSelect: (item: ReviewHistoryItem) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
  onExportItem: (item: ReviewHistoryItem) => void;
}

export function HistoryDrawer({
  isOpen,
  items,
  onClose,
  onSelect,
  onDelete,
  onClearAll,
  onExportItem,
}: HistoryDrawerProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs">
      <div className="flex h-full w-full max-w-md flex-col border-l border-slate-800 bg-[#090e18] shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3.5">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-cyan-400" />
            <h2 className="text-sm font-semibold text-slate-100">
              Review History
            </h2>
            <span className="rounded-full bg-slate-800 px-2 py-0.5 font-mono text-[11px] text-slate-300">
              {items.length}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {items.length > 0 && (
              <button
                type="button"
                onClick={onClearAll}
                className="rounded-md px-2 py-1 text-xs text-rose-400 transition hover:bg-rose-500/10"
              >
                Clear All
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close history"
              className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-800 hover:text-slate-200"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 space-y-2.5 overflow-y-auto p-4">
          {items.length === 0 ? (
            <div className="flex h-60 flex-col items-center justify-center text-center text-sm text-slate-400">
              <Clock className="mb-2 h-8 w-8 text-slate-600" />
              <p>No saved reviews yet.</p>
              <p className="mt-1 text-xs text-slate-500">
                Completed reviews are automatically saved locally.
              </p>
            </div>
          ) : (
            items.map((item) => {
              const lang = getLanguageConfig(item.language);
              const score = item.result.overallScore;
              const scoreColor =
                score >= 80
                  ? "text-emerald-400 border-emerald-500/30 bg-emerald-500/10"
                  : score >= 55
                    ? "text-amber-400 border-amber-500/30 bg-amber-500/10"
                    : "text-rose-400 border-rose-500/30 bg-rose-500/10";

              return (
                <div
                  key={item.id}
                  className="group rounded-xl border border-slate-800/90 bg-[#0d1422] p-3 transition hover:border-cyan-500/40"
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onSelect(item);
                        onClose();
                      }}
                      className="flex-1 text-left"
                    >
                      <div className="flex items-center gap-2">
                        <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-cyan-300">
                          {lang.shortTag}
                        </span>
                        <span className="truncate text-xs font-semibold text-slate-200">
                          {item.fileName ?? `snippet${lang.extension}`}
                        </span>
                        <span
                          className={`ml-auto rounded-md border px-1.5 py-0.5 font-mono text-[11px] font-bold ${scoreColor}`}
                        >
                          {score}
                        </span>
                      </div>
                      <p className="mt-1.5 line-clamp-2 text-xs text-slate-400">
                        {item.result.summary}
                      </p>
                      <div className="mt-2 flex items-center gap-2 font-mono text-[10px] text-slate-500">
                        <span>
                          {new Date(item.timestamp).toLocaleString()}
                        </span>
                        <span>·</span>
                        <span>{item.result.findings.length} findings</span>
                      </div>
                    </button>
                  </div>

                  <div className="mt-2.5 flex items-center justify-end gap-1.5 border-t border-slate-800/70 pt-2">
                    <button
                      type="button"
                      onClick={() => onExportItem(item)}
                      className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] text-slate-300 transition hover:bg-slate-800 hover:text-cyan-300"
                    >
                      <Download className="h-3 w-3" />
                      Export .md
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(item.id)}
                      className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] text-slate-400 transition hover:bg-rose-500/10 hover:text-rose-300"
                    >
                      <Trash2 className="h-3 w-3" />
                      Delete
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
