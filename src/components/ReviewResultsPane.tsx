"use client";

import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileWarning,
  GitCompare,
  LayoutDashboard,
  Sparkles,
} from "lucide-react";
import { DiffViewer } from "@/components/DiffViewer";
import { FindingsList } from "@/components/FindingsList";
import { ScoreRing } from "@/components/ScoreRing";
import { CODE_PRESETS } from "@/lib/presets";
import type { CodeReviewResult } from "@/types/review";

interface ReviewResultsPaneProps {
  result: CodeReviewResult | null;
  originalCode: string;
  isReviewing: boolean;
  error: string | null;
  onJumpToLine: (line: number) => void;
  onExportMarkdown: () => void;
  onSelectPreset: (presetId: string) => void;
}

type ResultTab = "overview" | "diff";

export function ReviewResultsPane({
  result,
  originalCode,
  isReviewing,
  error,
  onJumpToLine,
  onExportMarkdown,
  onSelectPreset,
}: ReviewResultsPaneProps) {
  const [activeTab, setActiveTab] = useState<ResultTab>("overview");

  if (isReviewing) {
    return (
      <section className="flex min-h-[540px] flex-col justify-center rounded-2xl border border-slate-800/90 bg-[#0b111d] p-6">
        <div className="mx-auto w-full max-w-md space-y-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 animate-pulse rounded-xl bg-cyan-500/20" />
            <div className="flex-1 space-y-2">
              <div className="h-3.5 w-2/3 animate-pulse rounded bg-slate-800" />
              <div className="h-3 w-1/2 animate-pulse rounded bg-slate-800/70" />
            </div>
          </div>
          <div className="h-28 w-full animate-pulse rounded-xl bg-slate-800/60" />
          <div className="h-24 w-full animate-pulse rounded-xl bg-slate-800/50" />
          <div className="h-24 w-full animate-pulse rounded-xl bg-slate-800/40" />
          <p className="text-center font-mono text-xs text-cyan-300/80">
            Scanning AST patterns, security sinks, and edge cases...
          </p>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="flex min-h-[540px] flex-col items-center justify-center rounded-2xl border border-rose-500/30 bg-[#0b111d] p-6 text-center">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-rose-500/40 bg-rose-500/15 text-rose-400">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h3 className="text-base font-semibold text-slate-100">
          Review Failed
        </h3>
        <p className="mt-1.5 max-w-md text-sm text-rose-200/90">{error}</p>
      </section>
    );
  }

  if (!result) {
    return (
      <section className="flex min-h-[540px] flex-col items-center justify-center rounded-2xl border border-slate-800/90 bg-[#0b111d] p-6 text-center">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-500/30 bg-gradient-to-br from-cyan-500/15 to-emerald-500/15 text-cyan-300">
          <Sparkles className="h-7 w-7" />
        </div>
        <h2 className="text-lg font-semibold text-slate-100">
          Ready to Review Your Code
        </h2>
        <p className="mt-1.5 max-w-md text-sm text-slate-400">
          Paste code, upload a source file, or load a sample buggy preset on the
          left, then click <span className="text-cyan-300">Run AI Review</span>.
        </p>

        <div className="mt-6 grid w-full max-w-lg grid-cols-1 gap-2.5 text-left sm:grid-cols-3">
          {CODE_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => onSelectPreset(preset.id)}
              className="rounded-xl border border-slate-800 bg-[#0f1726] p-3 transition hover:border-cyan-500/50 hover:bg-[#131e33]"
            >
              <div className="text-xs font-semibold text-slate-200">
                {preset.label}
              </div>
              <div className="mt-1 text-[11px] text-slate-400">
                {preset.subtitle}
              </div>
            </button>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section className="flex flex-col overflow-hidden rounded-2xl border border-slate-800/90 bg-[#0b111d] shadow-xl shadow-black/30">
      {/* Results Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/90 bg-[#0e1626] px-4 py-2.5">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setActiveTab("overview")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              activeTab === "overview"
                ? "bg-cyan-500/20 text-cyan-200"
                : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
            }`}
          >
            <LayoutDashboard className="h-3.5 w-3.5" />
            Findings &amp; Score
            <span className="rounded bg-slate-900/90 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
              {result.findings.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("diff")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              activeTab === "diff"
                ? "bg-cyan-500/20 text-cyan-200"
                : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
            }`}
          >
            <GitCompare className="h-3.5 w-3.5" />
            Suggested Fix &amp; Diff
          </button>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-medium ${
              result.mode === "gemini"
                ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                : "border-amber-500/40 bg-amber-500/15 text-amber-300"
            }`}
          >
            {result.mode === "gemini" ? (
              <CheckCircle2 className="h-3 w-3" />
            ) : (
              <FileWarning className="h-3 w-3" />
            )}
            {result.mode === "gemini" ? "Gemini AI" : "Demo Mode"}
          </span>

          <button
            type="button"
            onClick={onExportMarkdown}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-[#090e18] px-2.5 py-1.5 text-xs font-medium text-slate-200 transition hover:border-cyan-500/50 hover:text-white"
          >
            <Download className="h-3.5 w-3.5 text-cyan-400" />
            Export .md
          </button>
        </div>
      </div>

      {/* Results Body */}
      <div className="flex-1 space-y-5 overflow-y-auto p-4 lg:max-h-[660px]">
        {activeTab === "overview" ? (
          <>
            <ScoreRing
              score={result.overallScore}
              categoryScores={result.categoryScores}
            />

            <div className="rounded-xl border border-slate-800/80 bg-[#0f1726] p-3.5">
              <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Executive Summary
              </div>
              <p className="text-xs leading-relaxed text-slate-200">
                {result.summary}
              </p>
            </div>

            <div>
              <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Categorized Findings
              </h3>
              <FindingsList
                findings={result.findings}
                onJumpToLine={onJumpToLine}
              />
            </div>
          </>
        ) : (
          <DiffViewer
            originalCode={originalCode}
            fixedCode={result.fixedCode}
          />
        )}
      </div>
    </section>
  );
}
