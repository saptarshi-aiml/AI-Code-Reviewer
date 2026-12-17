import type { ReviewFocus, SupportedLanguage } from "@/types/review";

export interface LanguageConfig {
  id: SupportedLanguage;
  label: string;
  monacoId: string;
  extension: string;
  shortTag: string;
}

export const SUPPORTED_LANGUAGES: LanguageConfig[] = [
  {
    id: "python",
    label: "Python",
    monacoId: "python",
    extension: ".py",
    shortTag: "PY",
  },
  {
    id: "javascript",
    label: "JavaScript",
    monacoId: "javascript",
    extension: ".js",
    shortTag: "JS",
  },
  {
    id: "typescript",
    label: "TypeScript",
    monacoId: "typescript",
    extension: ".ts",
    shortTag: "TS",
  },
  {
    id: "cpp",
    label: "C++",
    monacoId: "cpp",
    extension: ".cpp",
    shortTag: "C++",
  },
  {
    id: "java",
    label: "Java",
    monacoId: "java",
    extension: ".java",
    shortTag: "JAVA",
  },
  {
    id: "go",
    label: "Go",
    monacoId: "go",
    extension: ".go",
    shortTag: "GO",
  },
];

export const EXTENSION_TO_LANGUAGE: Record<string, SupportedLanguage> = {
  ".py": "python",
  ".js": "javascript",
  ".ts": "typescript",
  ".cpp": "cpp",
  ".java": "java",
  ".go": "go",
};

export const REVIEW_FOCUS_OPTIONS: {
  id: ReviewFocus;
  label: string;
  description: string;
}[] = [
  { id: "bugs", label: "Bugs", description: "Logic errors, edge cases, crashes" },
  { id: "security", label: "Security", description: "Injections, auth flaws, leaks" },
  { id: "performance", label: "Performance", description: "Bottlenecks, N+1, memory" },
  { id: "style", label: "Code Style", description: "Readability, idioms, typing" },
];

export function getLanguageConfig(lang: SupportedLanguage): LanguageConfig {
  return (
    SUPPORTED_LANGUAGES.find((item) => item.id === lang) ??
    SUPPORTED_LANGUAGES[0]
  );
}
