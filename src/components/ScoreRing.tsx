"use client";

import type { CategoryScores } from "@/types/review";

interface ScoreRingProps {
  score: number;
  categoryScores: CategoryScores;
}

function getScoreColor(score: number) {
  if (score >= 80) {
    return {
      stroke: "#34d399",
      text: "text-emerald-400",
      bar: "bg-emerald-400",
      label: "Healthy",
    };
  }
  if (score >= 55) {
    return {
      stroke: "#fbbf24",
      text: "text-amber-400",
      bar: "bg-amber-400",
      label: "Needs Work",
    };
  }
  return {
    stroke: "#fb7185",
    text: "text-rose-400",
    bar: "bg-rose-400",
    label: "High Risk",
  };
}

export function ScoreRing({ score, categoryScores }: ScoreRingProps) {
  const clamped = Math.max(0, Math.min(100, score));
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;
  const theme = getScoreColor(clamped);

  const categories: { key: keyof CategoryScores; label: string }[] = [
    { key: "security", label: "Security" },
    { key: "reliability", label: "Reliability" },
    { key: "performance", label: "Performance" },
    { key: "maintainability", label: "Maintainability" },
  ];

  return (
    <div className="flex flex-col gap-5 rounded-xl border border-slate-800/80 bg-[#0b111d] p-4 sm:flex-row sm:items-center">
      <div className="flex items-center gap-4">
        <div className="relative h-28 w-28 shrink-0">
          <svg className="h-28 w-28 -rotate-90" viewBox="0 0 100 100">
            <circle
              cx="50"
              cy="50"
              r={radius}
              fill="none"
              stroke="#1e293b"
              strokeWidth="8"
            />
            <circle
              cx="50"
              cy="50"
              r={radius}
              fill="none"
              stroke={theme.stroke}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              className="transition-all duration-700 ease-out"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={`font-mono text-2xl font-bold ${theme.text}`}>
              {clamped}
            </span>
            <span className="text-[10px] uppercase tracking-wider text-slate-400">
              / 100
            </span>
          </div>
        </div>
        <div className="sm:hidden">
          <div className="text-xs uppercase tracking-wider text-slate-400">
            Quality Rating
          </div>
          <div className={`text-lg font-semibold ${theme.text}`}>
            {theme.label}
          </div>
        </div>
      </div>

      <div className="grid flex-1 grid-cols-1 gap-2.5 sm:grid-cols-2">
        {categories.map(({ key, label }) => {
          const val = categoryScores[key];
          const catTheme = getScoreColor(val);
          return (
            <div
              key={key}
              className="rounded-lg border border-slate-800/70 bg-[#0f1726] px-3 py-2"
            >
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="font-medium text-slate-300">{label}</span>
                <span className={`font-mono font-semibold ${catTheme.text}`}>
                  {val}
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${catTheme.bar}`}
                  style={{ width: `${Math.max(0, Math.min(100, val))}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
