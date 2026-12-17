"use client";

import { Code2, History, KeyRound, Settings, Sparkles } from "lucide-react";

interface HeaderBarProps {
  hasCustomKey: boolean;
  historyCount: number;
  onOpenHistory: () => void;
  onOpenSettings: () => void;
}

export function HeaderBar({
  hasCustomKey,
  historyCount,
  onOpenHistory,
  onOpenSettings,
}: HeaderBarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/90 bg-[#070b12]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-500/40 bg-gradient-to-br from-cyan-500/20 to-emerald-500/20 text-cyan-300 shadow-sm shadow-cyan-500/10">
            <Code2 className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold tracking-tight text-slate-100 sm:text-lg">
                AI Code Reviewer
              </h1>
              <span className="hidden rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-medium text-emerald-300 sm:inline-block">
                Gemini 2.5
              </span>
            </div>
            <p className="hidden text-xs text-slate-400 sm:block">
              Static analysis, security auditing &amp; automated refactoring
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenSettings}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
              hasCustomKey
                ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20"
                : "border-slate-800 bg-[#0d1422] text-slate-300 hover:border-slate-700 hover:text-white"
            }`}
          >
            {hasCustomKey ? (
              <KeyRound className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
            )}
            <span className="hidden sm:inline">
              {hasCustomKey ? "Custom Key Active" : "API Key / Demo"}
            </span>
            <Settings className="h-3.5 w-3.5 opacity-75" />
          </button>

          <button
            type="button"
            onClick={onOpenHistory}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-[#0d1422] px-2.5 py-1.5 text-xs font-medium text-slate-200 transition hover:border-cyan-500/40 hover:bg-[#111a2c]"
          >
            <History className="h-3.5 w-3.5 text-cyan-400" />
            <span>History</span>
            {historyCount > 0 && (
              <span className="rounded-full bg-cyan-500/20 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-cyan-300">
                {historyCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
