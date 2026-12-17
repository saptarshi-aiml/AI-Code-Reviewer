"use client";

import { useMemo, useState } from "react";
import {
  AlertOctagon,
  AlertTriangle,
  ArrowUpRight,
  Lightbulb,
  Sparkles,
} from "lucide-react";
import type { ReviewFinding, Severity } from "@/types/review";

interface FindingsListProps {
  findings: ReviewFinding[];
  onJumpToLine?: (line: number) => void;
}

type FilterOption = "All" | Severity;

const SEVERITY_STYLES: Record<
  Severity,
  {
    badge: string;
    border: string;
    icon: typeof AlertOctagon;
  }
> = {
  Critical: {
    badge: "border-rose-500/40 bg-rose-500/15 text-rose-300",
    border: "border-rose-500/25 hover:border-rose-500/50",
    icon: AlertOctagon,
  },
  Warning: {
    badge: "border-amber-500/40 bg-amber-500/15 text-amber-300",
    border: "border-amber-500/25 hover:border-amber-500/50",
    icon: AlertTriangle,
  },
  Suggestion: {
    badge: "border-cyan-500/40 bg-cyan-500/15 text-cyan-300",
    border: "border-cyan-500/25 hover:border-cyan-500/50",
    icon: Lightbulb,
  },
};

export function FindingsList({ findings, onJumpToLine }: FindingsListProps) {
  const [filter, setFilter] = useState<FilterOption>("All");

  const counts = useMemo(() => {
    return {
      All: findings.length,
      Critical: findings.filter((f) => f.severity === "Critical").length,
      Warning: findings.filter((f) => f.severity === "Warning").length,
      Suggestion: findings.filter((f) => f.severity === "Suggestion").length,
    };
  }, [findings]);

  const filtered = useMemo(() => {
    if (filter === "All") return findings;
    return findings.filter((f) => f.severity === filter);
  }, [findings, filter]);

  const filters: FilterOption[] = ["All", "Critical", "Warning", "Suggestion"];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-1.5">
        {filters.map((item) => {
          const active = filter === item;
          return (
            <button
              key={item}
              type="button"
              onClick={() => setFilter(item)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                active
                  ? "border-cyan-500/50 bg-cyan-500/15 text-cyan-200"
                  : "border-slate-800 bg-[#0b111d] text-slate-400 hover:border-slate-700 hover:text-slate-200"
              }`}
            >
              <span>{item}</span>
              <span className="rounded bg-slate-900/90 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
                {counts[item]}
              </span>
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-800/80 bg-[#0b111d] p-6 text-center text-sm text-slate-400">
          No {filter === "All" ? "" : filter.toLowerCase()} findings in this
          review.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((finding) => {
            const style = SEVERITY_STYLES[finding.severity];
            const Icon = style.icon;

            return (
              <article
                key={finding.id}
                className={`rounded-xl border bg-[#0b111d] p-4 transition ${style.border}`}
              >
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-semibold ${style.badge}`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {finding.severity}
                    </span>
                    <span className="rounded-md border border-slate-700/80 bg-slate-800/60 px-2 py-0.5 text-xs text-slate-300">
                      {finding.category}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onJumpToLine?.(finding.line)}
                    title="Jump to line in editor"
                    className="inline-flex items-center gap-1 rounded-md border border-slate-700/80 bg-[#0f1726] px-2 py-0.5 font-mono text-xs text-cyan-300 transition hover:border-cyan-500/50 hover:bg-cyan-500/10"
                  >
                    Line {finding.line}
                    <ArrowUpRight className="h-3 w-3" />
                  </button>
                </div>

                <h4 className="mb-1.5 text-sm font-semibold text-slate-100">
                  {finding.title}
                </h4>

                <p className="text-xs leading-relaxed text-slate-300">
                  {finding.explanation}
                </p>

                {finding.whyItMatters && (
                  <div className="mt-2.5 rounded-lg border border-slate-800/90 bg-[#070b12]/80 px-3 py-2 text-xs text-slate-400">
                    <span className="font-semibold text-slate-300">
                      Why it matters:{" "}
                    </span>
                    {finding.whyItMatters}
                  </div>
                )}

                {finding.suggestion && (
                  <div className="mt-2 flex items-start gap-1.5 text-xs text-emerald-300/90">
                    <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                    <span>{finding.suggestion}</span>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
