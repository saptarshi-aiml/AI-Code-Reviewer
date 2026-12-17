"use client";

import { useCallback, useEffect, useState } from "react";
import { CodeEditorPane } from "@/components/CodeEditorPane";
import { HeaderBar } from "@/components/HeaderBar";
import { HistoryDrawer } from "@/components/HistoryDrawer";
import { ReviewResultsPane } from "@/components/ReviewResultsPane";
import { SettingsModal } from "@/components/SettingsModal";
import { buildMarkdownReport } from "@/lib/export-markdown";
import { CODE_PRESETS } from "@/lib/presets";
import type {
  CodeReviewResult,
  ReviewFocus,
  ReviewHistoryItem,
  SupportedLanguage,
} from "@/types/review";

const HISTORY_STORAGE_KEY = "ai_code_reviewer_history_v1";
const API_KEY_STORAGE_KEY = "ai_code_reviewer_gemini_key";
const MAX_HISTORY_ITEMS = 25;

export default function HomePage() {
  const [code, setCode] = useState<string>(CODE_PRESETS[0].code);
  const [language, setLanguage] = useState<SupportedLanguage>(
    CODE_PRESETS[0].language
  );
  const [fileName, setFileName] = useState<string | undefined>(
    CODE_PRESETS[0].fileName
  );
  const [focuses, setFocuses] = useState<ReviewFocus[]>([
    "bugs",
    "security",
    "performance",
    "style",
  ]);

  const [result, setResult] = useState<CodeReviewResult | null>(null);
  const [reviewedCode, setReviewedCode] = useState<string>(CODE_PRESETS[0].code);
  const [isReviewing, setIsReviewing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [customApiKey, setCustomApiKey] = useState("");
  const [history, setHistory] = useState<ReviewHistoryItem[]>([]);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [jumpToLineRequest, setJumpToLineRequest] = useState<{
    line: number;
    nonce: number;
  } | null>(null);

  useEffect(() => {
    try {
      const savedKey = localStorage.getItem(API_KEY_STORAGE_KEY);
      if (savedKey) setCustomApiKey(savedKey);

      const savedHistory = localStorage.getItem(HISTORY_STORAGE_KEY);
      if (savedHistory) {
        const parsed = JSON.parse(savedHistory) as ReviewHistoryItem[];
        if (Array.isArray(parsed)) setHistory(parsed);
      }
    } catch {
      // Ignore storage read errors in restricted environments
    }
  }, []);

  const persistHistory = useCallback((items: ReviewHistoryItem[]) => {
    setHistory(items);
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore quota errors
    }
  }, []);

  const handleSaveApiKey = (key: string) => {
    setCustomApiKey(key);
    try {
      if (key) {
        localStorage.setItem(API_KEY_STORAGE_KEY, key);
      } else {
        localStorage.removeItem(API_KEY_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  };

  const handleToggleFocus = (focus: ReviewFocus) => {
    setFocuses((prev) => {
      if (prev.includes(focus)) {
        return prev.length > 1 ? prev.filter((f) => f !== focus) : prev;
      }
      return [...prev, focus];
    });
  };

  const handleSelectPreset = (presetId: string) => {
    const preset = CODE_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setLanguage(preset.language);
    setFileName(preset.fileName);
    setCode(preset.code);
    setResult(null);
    setError(null);
  };

  const handleRunReview = useCallback(async () => {
    if (!code.trim() || isReviewing) return;

    setIsReviewing(true);
    setError(null);

    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (customApiKey.trim()) {
        headers["x-gemini-api-key"] = customApiKey.trim();
      }

      const response = await fetch("/api/review", {
        method: "POST",
        headers,
        body: JSON.stringify({
          code,
          language,
          focuses,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to review code.");
      }

      const reviewResult = data as CodeReviewResult;
      setResult(reviewResult);
      setReviewedCode(code);

      const newEntry: ReviewHistoryItem = {
        id:
          typeof crypto !== "undefined" && crypto.randomUUID
            ? crypto.randomUUID()
            : `${Date.now()}`,
        timestamp: Date.now(),
        language,
        fileName,
        focuses: [...focuses],
        originalCode: code,
        result: reviewResult,
      };

      persistHistory([newEntry, ...history].slice(0, MAX_HISTORY_ITEMS));
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "An unexpected error occurred."
      );
    } finally {
      setIsReviewing(false);
    }
  }, [code, customApiKey, fileName, focuses, history, isReviewing, language, persistHistory]);

  const downloadMarkdown = (params: {
    reviewResult: CodeReviewResult;
    sourceCode: string;
    lang: SupportedLanguage;
    name?: string;
    reviewFocuses: ReviewFocus[];
    timestamp?: number;
  }) => {
    const md = buildMarkdownReport({
      result: params.reviewResult,
      originalCode: params.sourceCode,
      language: params.lang,
      fileName: params.name,
      focuses: params.reviewFocuses,
      timestamp: params.timestamp,
    });

    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(params.name ?? "code-review").replace(/\.[^.]+$/, "")}-review.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#070b12]">
      <HeaderBar
        hasCustomKey={Boolean(customApiKey.trim())}
        historyCount={history.length}
        onOpenHistory={() => setIsHistoryOpen(true)}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      <main className="mx-auto grid w-full max-w-[1600px] flex-1 grid-cols-1 gap-5 px-4 py-5 sm:px-6 lg:grid-cols-2">
        <CodeEditorPane
          code={code}
          language={language}
          fileName={fileName}
          focuses={focuses}
          isReviewing={isReviewing}
          jumpToLineRequest={jumpToLineRequest}
          onCodeChange={setCode}
          onLanguageChange={setLanguage}
          onFileNameChange={setFileName}
          onToggleFocus={handleToggleFocus}
          onSelectPreset={handleSelectPreset}
          onRunReview={handleRunReview}
        />

        <ReviewResultsPane
          result={result}
          originalCode={reviewedCode}
          isReviewing={isReviewing}
          error={error}
          onJumpToLine={(line) =>
            setJumpToLineRequest({ line, nonce: Date.now() })
          }
          onExportMarkdown={() => {
            if (!result) return;
            downloadMarkdown({
              reviewResult: result,
              sourceCode: reviewedCode,
              lang: language,
              name: fileName,
              reviewFocuses: focuses,
            });
          }}
          onSelectPreset={handleSelectPreset}
        />
      </main>

      <HistoryDrawer
        isOpen={isHistoryOpen}
        items={history}
        onClose={() => setIsHistoryOpen(false)}
        onSelect={(item) => {
          setCode(item.originalCode);
          setReviewedCode(item.originalCode);
          setLanguage(item.language);
          setFileName(item.fileName);
          setFocuses(item.focuses);
          setResult(item.result);
          setError(null);
        }}
        onDelete={(id) =>
          persistHistory(history.filter((item) => item.id !== id))
        }
        onClearAll={() => persistHistory([])}
        onExportItem={(item) =>
          downloadMarkdown({
            reviewResult: item.result,
            sourceCode: item.originalCode,
            lang: item.language,
            name: item.fileName,
            reviewFocuses: item.focuses,
            timestamp: item.timestamp,
          })
        }
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        apiKey={customApiKey}
        onClose={() => setIsSettingsOpen(false)}
        onSaveKey={handleSaveApiKey}
      />
    </div>
  );
}
