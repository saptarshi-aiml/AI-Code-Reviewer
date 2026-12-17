"use client";

import { useEffect, useRef } from "react";
import Editor, { type OnMount } from "@monaco-editor/react";
import type { editor } from "monaco-editor";
import {
  Bug,
  FileUp,
  Gauge,
  Loader2,
  Paintbrush,
  Play,
  ShieldAlert,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  EXTENSION_TO_LANGUAGE,
  REVIEW_FOCUS_OPTIONS,
  SUPPORTED_LANGUAGES,
  getLanguageConfig,
} from "@/lib/languages";
import { CODE_PRESETS } from "@/lib/presets";
import type { ReviewFocus, SupportedLanguage } from "@/types/review";

interface CodeEditorPaneProps {
  code: string;
  language: SupportedLanguage;
  fileName?: string;
  focuses: ReviewFocus[];
  isReviewing: boolean;
  jumpToLineRequest: { line: number; nonce: number } | null;
  onCodeChange: (value: string) => void;
  onLanguageChange: (lang: SupportedLanguage) => void;
  onFileNameChange: (name?: string) => void;
  onToggleFocus: (focus: ReviewFocus) => void;
  onSelectPreset: (presetId: string) => void;
  onRunReview: () => void;
}

const FOCUS_ICONS: Record<ReviewFocus, typeof Bug> = {
  bugs: Bug,
  security: ShieldAlert,
  performance: Gauge,
  style: Paintbrush,
};

export function CodeEditorPane({
  code,
  language,
  fileName,
  focuses,
  isReviewing,
  jumpToLineRequest,
  onCodeChange,
  onLanguageChange,
  onFileNameChange,
  onToggleFocus,
  onSelectPreset,
  onRunReview,
}: CodeEditorPaneProps) {
  const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const langConfig = getLanguageConfig(language);
  const lineCount = code ? code.split(/\r?\n/).length : 0;

  const handleEditorMount: OnMount = (editorInstance, monaco) => {
    editorRef.current = editorInstance;
    editorInstance.addCommand(
      monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter,
      () => {
        onRunReview();
      }
    );
  };

  useEffect(() => {
    if (!jumpToLineRequest || !editorRef.current) return;
    const { line } = jumpToLineRequest;
    editorRef.current.revealLineInCenter(line);
    editorRef.current.setPosition({ lineNumber: line, column: 1 });
    editorRef.current.focus();
  }, [jumpToLineRequest]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const extMatch = file.name.match(/\.[a-z0-9]+$/i);
    if (extMatch) {
      const mapped = EXTENSION_TO_LANGUAGE[extMatch[0].toLowerCase()];
      if (mapped) {
        onLanguageChange(mapped);
      }
    }

    const text = await file.text();
    onFileNameChange(file.name);
    onCodeChange(text);
    e.target.value = "";
  };

  return (
    <section className="flex flex-col overflow-hidden rounded-2xl border border-slate-800/90 bg-[#0b111d] shadow-xl shadow-black/30">
      {/* Top Toolbar: Language, Upload, Presets */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/90 bg-[#0e1626] px-3.5 py-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Programming Language"
            value={language}
            onChange={(e) => {
              onLanguageChange(e.target.value as SupportedLanguage);
              onFileNameChange(undefined);
            }}
            className="rounded-lg border border-slate-700/80 bg-[#090e18] px-2.5 py-1.5 font-mono text-xs font-medium text-slate-200 outline-none transition focus:border-cyan-500"
          >
            {SUPPORTED_LANGUAGES.map((lang) => (
              <option key={lang.id} value={lang.id}>
                {lang.label} ({lang.extension})
              </option>
            ))}
          </select>

          <input
            ref={fileInputRef}
            type="file"
            accept=".py,.js,.ts,.cpp,.java,.go"
            onChange={handleFileUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-[#090e18] px-2.5 py-1.5 text-xs font-medium text-slate-300 transition hover:border-cyan-500/50 hover:text-white"
          >
            <FileUp className="h-3.5 w-3.5 text-cyan-400" />
            Upload File
          </button>

          {fileName && (
            <span className="rounded-md border border-slate-700/70 bg-slate-800/60 px-2 py-1 font-mono text-[11px] text-slate-300">
              {fileName}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            onCodeChange("");
            onFileNameChange(undefined);
          }}
          disabled={!code}
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-slate-400 transition hover:bg-slate-800 hover:text-rose-300 disabled:opacity-40"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Clear
        </button>
      </div>

      {/* Sample Presets Bar */}
      <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-800/80 bg-[#090e18] px-3.5 py-2">
        <span className="mr-1 inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          <Sparkles className="h-3 w-3 text-emerald-400" />
          Samples:
        </span>
        {CODE_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => onSelectPreset(preset.id)}
            title={preset.subtitle}
            className="rounded-md border border-slate-800 bg-[#0e1626] px-2.5 py-1 text-xs text-slate-300 transition hover:border-cyan-500/50 hover:bg-cyan-500/10 hover:text-cyan-200"
          >
            {preset.label}
          </button>
        ))}
      </div>

      {/* Review Focus Toggles */}
      <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-800/80 bg-[#0b111d] px-3.5 py-2">
        <span className="mr-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Focus:
        </span>
        {REVIEW_FOCUS_OPTIONS.map((option) => {
          const active = focuses.includes(option.id);
          const Icon = FOCUS_ICONS[option.id];
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => onToggleFocus(option.id)}
              title={option.description}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                active
                  ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-200"
                  : "border-slate-800 bg-[#090e18] text-slate-400 hover:border-slate-700 hover:text-slate-200"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {option.label}
            </button>
          );
        })}
      </div>

      {/* Monaco Editor */}
      <div className="relative h-[430px] min-h-[360px] w-full bg-[#1e1e1e] lg:h-[540px]">
        <Editor
          height="100%"
          language={langConfig.monacoId}
          value={code}
          theme="vs-dark"
          onChange={(val) => onCodeChange(val ?? "")}
          onMount={handleEditorMount}
          options={{
            minimap: { enabled: false },
            fontSize: 13,
            lineHeight: 21,
            fontFamily: "var(--font-mono), JetBrains Mono, monospace",
            padding: { top: 14, bottom: 14 },
            scrollBeyondLastLine: false,
            smoothScrolling: true,
            tabSize: 2,
            automaticLayout: true,
            wordWrap: "on",
          }}
        />
      </div>

      {/* Bottom Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/90 bg-[#0e1626] px-4 py-3">
        <div className="flex items-center gap-3 font-mono text-xs text-slate-400">
          <span>{lineCount} lines</span>
          <span>·</span>
          <span>{code.length.toLocaleString()} chars</span>
          <span className="hidden text-slate-500 sm:inline">
            (Ctrl/Cmd + Enter to run)
          </span>
        </div>

        <button
          type="button"
          onClick={onRunReview}
          disabled={isReviewing || !code.trim()}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isReviewing ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Analyzing Code...
            </>
          ) : (
            <>
              <Play className="h-4 w-4 fill-current" />
              Run AI Review
            </>
          )}
        </button>
      </div>
    </section>
  );
}
