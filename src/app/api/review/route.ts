import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI, Type } from "@google/genai";
import { runDemoReview } from "@/lib/demo-reviewer";
import type {
  CodeReviewResult,
  FindingCategory,
  ReviewFinding,
  ReviewFocus,
  Severity,
  SupportedLanguage,
} from "@/types/review";

const MAX_CODE_CHARS = 50_000;
const VALID_LANGUAGES = new Set<SupportedLanguage>([
  "python",
  "javascript",
  "typescript",
  "cpp",
  "java",
  "go",
]);
const VALID_FOCUSES = new Set<ReviewFocus>([
  "bugs",
  "security",
  "performance",
  "style",
]);

const GEMINI_MODEL = "gemini-2.5-flash";

const reviewResponseSchema = {
  type: Type.OBJECT,
  properties: {
    overallScore: {
      type: Type.INTEGER,
      description: "Overall code quality score from 0 to 100.",
    },
    summary: {
      type: Type.STRING,
      description: "Concise 2-3 sentence executive summary of the review.",
    },
    categoryScores: {
      type: Type.OBJECT,
      properties: {
        security: { type: Type.INTEGER },
        reliability: { type: Type.INTEGER },
        performance: { type: Type.INTEGER },
        maintainability: { type: Type.INTEGER },
      },
      required: ["security", "reliability", "performance", "maintainability"],
    },
    findings: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          severity: {
            type: Type.STRING,
            enum: ["Critical", "Warning", "Suggestion"],
          },
          category: {
            type: Type.STRING,
            enum: ["Security", "Reliability", "Performance", "Maintainability"],
          },
          line: {
            type: Type.INTEGER,
            description: "1-based line number in the submitted code.",
          },
          title: { type: Type.STRING },
          explanation: { type: Type.STRING },
          whyItMatters: { type: Type.STRING },
          suggestion: { type: Type.STRING },
        },
        required: [
          "severity",
          "category",
          "line",
          "title",
          "explanation",
          "whyItMatters",
        ],
      },
    },
    fixedCode: {
      type: Type.STRING,
      description:
        "Complete refactored and fixed version of the submitted code.",
    },
  },
  required: [
    "overallScore",
    "summary",
    "categoryScores",
    "findings",
    "fixedCode",
  ],
};

function clampScore(value: unknown, fallback = 70): number {
  const num = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(0, Math.min(100, Math.round(num)));
}

function normalizeSeverity(val: unknown): Severity {
  if (val === "Critical" || val === "Warning" || val === "Suggestion") {
    return val;
  }
  return "Suggestion";
}

function normalizeCategory(val: unknown): FindingCategory {
  if (
    val === "Security" ||
    val === "Reliability" ||
    val === "Performance" ||
    val === "Maintainability"
  ) {
    return val;
  }
  return "Maintainability";
}

export async function POST(req: NextRequest) {
  try {
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Request body must be an object." },
        { status: 400 }
      );
    }

    const { code, language, focuses } = body as {
      code?: unknown;
      language?: unknown;
      focuses?: unknown;
    };

    if (typeof code !== "string" || code.trim().length === 0) {
      return NextResponse.json(
        { error: "Please provide non-empty source code to review." },
        { status: 400 }
      );
    }

    if (code.length > MAX_CODE_CHARS) {
      return NextResponse.json(
        {
          error: `Code exceeds maximum allowed length of ${MAX_CODE_CHARS.toLocaleString()} characters.`,
        },
        { status: 413 }
      );
    }

    if (
      typeof language !== "string" ||
      !VALID_LANGUAGES.has(language as SupportedLanguage)
    ) {
      return NextResponse.json(
        { error: "Unsupported programming language selected." },
        { status: 400 }
      );
    }

    const validFocuses: ReviewFocus[] = Array.isArray(focuses)
      ? focuses.filter(
          (f): f is ReviewFocus =>
            typeof f === "string" && VALID_FOCUSES.has(f as ReviewFocus)
        )
      : ["bugs", "security", "performance", "style"];

    const activeFocuses: ReviewFocus[] =
      validFocuses.length > 0
        ? validFocuses
        : ["bugs", "security", "performance", "style"];

    const headerKey = req.headers.get("x-gemini-api-key")?.trim();
    const envKey = process.env.GEMINI_API_KEY?.trim();
    const apiKey =
      headerKey ||
      (envKey && envKey !== "your_api_key_here" ? envKey : undefined);

    if (!apiKey) {
      const demoResult = runDemoReview(
        code,
        language as SupportedLanguage,
        activeFocuses
      );
      return NextResponse.json(demoResult, { status: 200 });
    }

    const numberedCode = code
      .split(/\r?\n/)
      .map((line, idx) => `${idx + 1}: ${line}`)
      .join("\n");

    const prompt = [
      `You are a Principal Software Engineer and AppSec Specialist performing a thorough code review.`,
      `Language: ${language}`,
      `Review Focus Areas: ${activeFocuses.join(", ")}`,
      ``,
      `Instructions:`,
      `1. Analyze the numbered source code below carefully.`,
      `2. Return accurate 1-based line numbers matching the numbered lines.`,
      `3. Prioritize findings matching the requested focus areas (${activeFocuses.join(", ")}).`,
      `4. Provide a complete, production-ready refactored version of the code in "fixedCode" without placeholders or omissions.`,
      `5. Score strictly and realistically from 0 to 100.`,
      ``,
      `Source Code:`,
      "```" + language,
      numberedCode,
      "```",
    ].join("\n");

    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        temperature: 0.2,
        responseMimeType: "application/json",
        responseSchema: reviewResponseSchema,
      },
    });

    const rawText = response.text;
    if (!rawText) {
      return NextResponse.json(
        { error: "Gemini returned an empty response. Please try again." },
        { status: 502 }
      );
    }

    const parsed = JSON.parse(rawText) as Record<string, unknown>;
    const rawFindings = Array.isArray(parsed.findings) ? parsed.findings : [];
    const totalLines = code.split(/\r?\n/).length;

    const findings: ReviewFinding[] = rawFindings.map((item, idx) => {
      const f = (item ?? {}) as Record<string, unknown>;
      const rawLine = typeof f.line === "number" ? Math.round(f.line) : 1;
      const line = Math.max(1, Math.min(totalLines, rawLine));
      return {
        id: `finding-${idx + 1}`,
        severity: normalizeSeverity(f.severity),
        category: normalizeCategory(f.category),
        line,
        title:
          typeof f.title === "string" && f.title.trim()
            ? f.title.trim()
            : "Code improvement",
        explanation:
          typeof f.explanation === "string" ? f.explanation.trim() : "",
        whyItMatters:
          typeof f.whyItMatters === "string" ? f.whyItMatters.trim() : "",
        suggestion:
          typeof f.suggestion === "string" && f.suggestion.trim()
            ? f.suggestion.trim()
            : undefined,
      };
    });

    const rawScores = (parsed.categoryScores ?? {}) as Record<string, unknown>;

    const result: CodeReviewResult = {
      overallScore: clampScore(parsed.overallScore, 70),
      summary:
        typeof parsed.summary === "string" && parsed.summary.trim()
          ? parsed.summary.trim()
          : "Code review completed.",
      categoryScores: {
        security: clampScore(rawScores.security, 70),
        reliability: clampScore(rawScores.reliability, 70),
        performance: clampScore(rawScores.performance, 70),
        maintainability: clampScore(rawScores.maintainability, 70),
      },
      findings,
      fixedCode:
        typeof parsed.fixedCode === "string" && parsed.fixedCode.trim()
          ? parsed.fixedCode
          : code,
      mode: "gemini",
      modelUsed: GEMINI_MODEL,
    };

    return NextResponse.json(result, { status: 200 });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Unexpected server error.";
    const lower = message.toLowerCase();

    if (
      lower.includes("api_key_invalid") ||
      lower.includes("api key not valid") ||
      lower.includes("unauthorized") ||
      lower.includes("401")
    ) {
      return NextResponse.json(
        {
          error:
            "Invalid Gemini API key. Check your key in Settings or remove it to use Demo Mode.",
        },
        { status: 401 }
      );
    }

    if (lower.includes("429") || lower.includes("quota") || lower.includes("rate")) {
      return NextResponse.json(
        {
          error:
            "Gemini API rate limit or quota exceeded. Please wait a moment and try again.",
        },
        { status: 429 }
      );
    }

    return NextResponse.json(
      { error: `Failed to complete code review: ${message}` },
      { status: 500 }
    );
  }
}
