export type SupportedLanguage =
  | "python"
  | "javascript"
  | "typescript"
  | "cpp"
  | "java"
  | "go";

export type ReviewFocus = "bugs" | "security" | "performance" | "style";

export type Severity = "Critical" | "Warning" | "Suggestion";

export type FindingCategory =
  | "Security"
  | "Reliability"
  | "Performance"
  | "Maintainability";

export interface ReviewFinding {
  id: string;
  severity: Severity;
  category: FindingCategory;
  line: number;
  title: string;
  explanation: string;
  whyItMatters: string;
  suggestion?: string;
}

export interface CategoryScores {
  security: number;
  reliability: number;
  performance: number;
  maintainability: number;
}

export interface CodeReviewResult {
  overallScore: number;
  summary: string;
  categoryScores: CategoryScores;
  findings: ReviewFinding[];
  fixedCode: string;
  mode: "gemini" | "demo";
  modelUsed?: string;
}

export interface ReviewHistoryItem {
  id: string;
  timestamp: number;
  language: SupportedLanguage;
  fileName?: string;
  focuses: ReviewFocus[];
  originalCode: string;
  result: CodeReviewResult;
}

export interface ReviewPreset {
  id: string;
  label: string;
  subtitle: string;
  language: SupportedLanguage;
  fileName: string;
  code: string;
}
