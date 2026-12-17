"use client";

import { useEffect, useState } from "react";
import { Eye, EyeOff, KeyRound, ShieldCheck, X } from "lucide-react";

interface SettingsModalProps {
  isOpen: boolean;
  apiKey: string;
  onClose: () => void;
  onSaveKey: (key: string) => void;
}

export function SettingsModal({
  isOpen,
  apiKey,
  onClose,
  onSaveKey,
}: SettingsModalProps) {
  const [draft, setDraft] = useState(apiKey);
  const [showKey, setShowKey] = useState(false);

  useEffect(() => {
    setDraft(apiKey);
  }, [apiKey, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveKey(draft.trim());
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-[#0b111d] p-5 shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-500/30 bg-cyan-500/10 text-cyan-300">
              <KeyRound className="h-4 w-4" />
            </div>
            <h2 className="text-sm font-semibold text-slate-100">
              Gemini API Settings
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-800 hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="gemini-api-key"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              Google Gemini API Key (Optional)
            </label>
            <div className="relative">
              <input
                id="gemini-api-key"
                type={showKey ? "text" : "password"}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="AIzaSy..."
                className="w-full rounded-xl border border-slate-700/90 bg-[#070b12] py-2 pr-10 pl-3 font-mono text-xs text-slate-100 outline-none transition focus:border-cyan-500"
              />
              <button
                type="button"
                onClick={() => setShowKey((prev) => !prev)}
                aria-label={showKey ? "Hide API key" : "Show API key"}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 text-slate-400 hover:text-slate-200"
              >
                {showKey ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#070b12]/80 p-3 text-xs leading-relaxed text-slate-400">
            <div className="mb-1 flex items-center gap-1.5 font-medium text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              Stored locally in your browser
            </div>
            Your key is saved to <code className="text-slate-300">localStorage</code>{" "}
            and sent only to <code className="text-slate-300">/api/review</code>{" "}
            via the <code className="text-slate-300">x-gemini-api-key</code>{" "}
            header. Leave blank to use the server&apos;s{" "}
            <code className="text-slate-300">GEMINI_API_KEY</code> or Demo Mode.
          </div>

          <div className="flex items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                setDraft("");
                onSaveKey("");
                onClose();
              }}
              className="rounded-lg border border-slate-800 px-3 py-1.5 text-xs text-slate-400 transition hover:border-slate-700 hover:text-slate-200"
            >
              Clear Key
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg px-3 py-1.5 text-xs text-slate-300 transition hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-cyan-500 px-4 py-1.5 text-xs font-semibold text-slate-950 transition hover:bg-cyan-400"
              >
                Save Settings
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
