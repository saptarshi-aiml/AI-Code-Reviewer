import { getLanguageConfig } from "@/lib/languages";
import type {
  CodeReviewResult,
  ReviewFocus,
  SupportedLanguage,
} from "@/types/review";

export function buildMarkdownReport(params: {
  result: CodeReviewResult;
  originalCode: string;
  language: SupportedLanguage;
  fileName?: string;
  focuses: ReviewFocus[];
  timestamp?: number;
}): string {
  const { result, originalCode, language, fileName, focuses, timestamp } =
    params;
  const langConfig = getLanguageConfig(language);
  const dateStr = new Date(timestamp ?? Date.now()).toISOString();

  const lines: string[] = [
    `# AI Code Review Report`,
    ``,
    `- **File / Target:** ${fileName ?? `snippet${langConfig.extension}`}`,
    `- **Language:** ${langConfig.label}`,
    `- **Focus Areas:** ${focuses.join(", ")}`,
    `- **Engine:** ${result.mode === "gemini" ? `Google Gemini (${result.modelUsed ?? "gemini-2.5-flash"})` : "Demo Mode (Local Static Analyzer)"}`,
    `- **Generated:** ${dateStr}`,
    ``,
    `## Overall Quality Score: ${result.overallScore}/100`,
    ``,
    `| Category | Score |`,
    `| --- | --- |`,
    `| Security | ${result.categoryScores.security}/100 |`,
    `| Reliability | ${result.categoryScores.reliability}/100 |`,
    `| Performance | ${result.categoryScores.performance}/100 |`,
    `| Maintainability | ${result.categoryScores.maintainability}/100 |`,
    ``,
    `### Executive Summary`,
    ``,
    result.summary,
    ``,
    `## Findings (${result.findings.length})`,
    ``,
  ];

  if (result.findings.length === 0) {
    lines.push(`No issues found.`);
  } else {
    result.findings.forEach((f, index) => {
      lines.push(
        `### ${index + 1}. [${f.severity}] ${f.title} (Line ${f.line} · ${f.category})`
      );
      lines.push(``);
      lines.push(`**Explanation:** ${f.explanation}`);
      lines.push(``);
      lines.push(`**Why it matters:** ${f.whyItMatters}`);
      if (f.suggestion) {
        lines.push(``);
        lines.push(`**Suggested fix:** ${f.suggestion}`);
      }
      lines.push(``);
    });
  }

  lines.push(`## Refactored Code`);
  lines.push(``);
  lines.push("```" + langConfig.monacoId);
  lines.push(result.fixedCode);
  lines.push("```");
  lines.push(``);
  lines.push(`## Original Code`);
  lines.push(``);
  lines.push("```" + langConfig.monacoId);
  lines.push(originalCode);
  lines.push("```");

  return lines.join("\n");
}
