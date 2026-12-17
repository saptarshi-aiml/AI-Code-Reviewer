import type {
  CodeReviewResult,
  ReviewFinding,
  ReviewFocus,
  SupportedLanguage,
} from "@/types/review";
import { CODE_PRESETS } from "@/lib/presets";

const PRESET_REVIEWS: Record<string, Omit<CodeReviewResult, "mode">> = {
  "python-sqli": {
    overallScore: 34,
    summary:
      "Critical SQL injection vulnerabilities, plaintext password comparison, and unclosed database connections detected. Switching to parameterized queries, constant-time hash verification, and context managers resolves the major risks.",
    categoryScores: {
      security: 18,
      reliability: 42,
      performance: 45,
      maintainability: 52,
    },
    findings: [
      {
        id: "py-1",
        severity: "Critical",
        category: "Security",
        line: 8,
        title: "SQL Injection via f-string interpolation",
        explanation:
          "User-supplied `username` is interpolated directly into the SQL query string, allowing an attacker to bypass authentication or dump database tables.",
        whyItMatters:
          "An attacker can pass `' OR '1'='1` as the username to log in as the first user in the table or execute arbitrary SQLite statements.",
        suggestion: "Use parameterized placeholders (`?`) in `cursor.execute()`.",
      },
      {
        id: "py-2",
        severity: "Critical",
        category: "Security",
        line: 12,
        title: "Plaintext password comparison",
        explanation:
          "`row[1] == password` compares a raw password directly instead of verifying a cryptographic hash, and uses non-constant-time equality.",
        whyItMatters:
          "If the database is leaked, all user passwords are exposed in plaintext. Timing attacks can also leak character-by-character matches.",
        suggestion:
          "Use `hmac.compare_digest` with a salted password hash (e.g. `hashlib.scrypt` or `bcrypt`).",
      },
      {
        id: "py-3",
        severity: "Warning",
        category: "Performance",
        line: 20,
        title: "N+1 query pattern inside loop",
        explanation:
          "`get_user_orders` executes a separate SQL query for each `uid` in `user_ids` and concatenates `uid` into the SQL string.",
        whyItMatters:
          "Querying in a loop scales poorly with large lists and reintroduces SQL injection.",
        suggestion: "Batch the lookup with a single `WHERE user_id IN (...)` query.",
      },
      {
        id: "py-4",
        severity: "Warning",
        category: "Reliability",
        line: 4,
        title: "Database connections are never closed",
        explanation:
          "`sqlite3.connect(db_path)` is opened without a `with` context manager or `conn.close()`.",
        whyItMatters:
          "Leaked connections can exhaust file descriptors and hold write locks under load.",
        suggestion: "Wrap `sqlite3.connect(db_path)` with `with sqlite3.connect(...) as conn:`.",
      },
      {
        id: "py-5",
        severity: "Suggestion",
        category: "Maintainability",
        line: 12,
        title: "Use `is not None` and add type annotations",
        explanation:
          "PEP 8 recommends `row is not None` instead of `row != None`, and adding type hints improves static analysis.",
        whyItMatters:
          "Improves readability and prevents subtle bugs when custom objects override `__ne__`.",
      },
    ],
    fixedCode: `import hashlib
import hmac
import sqlite3
from typing import Any, Optional


def verify_password(password: str, stored_hash: str) -> bool:
    """Verify a password against a salt:scrypt_hex stored hash."""
    try:
        salt_hex, expected_hex = stored_hash.split(":", 1)
    except ValueError:
        return False
    derived = hashlib.scrypt(
        password.encode("utf-8"),
        salt=bytes.fromhex(salt_hex),
        n=16384,
        r=8,
        p=1,
    ).hex()
    return hmac.compare_digest(derived, expected_hex)


def authenticate_user(
    db_path: str, username: str, password: str
) -> Optional[dict[str, Any]]:
    with sqlite3.connect(db_path) as conn:
        cursor = conn.cursor()
        cursor.execute(
            "SELECT id, password_hash, role FROM users WHERE username = ?",
            (username,),
        )
        row = cursor.fetchone()

    if row is not None and verify_password(password, row[1]):
        return {"id": row[0], "role": row[2]}

    return None


def get_user_orders(db_path: str, user_ids: list[int]) -> list[tuple[Any, ...]]:
    if not user_ids:
        return []

    placeholders = ",".join("?" for _ in user_ids)
    query = f"SELECT * FROM orders WHERE user_id IN ({placeholders})"

    with sqlite3.connect(db_path) as conn:
        cursor = conn.cursor()
        cursor.execute(query, tuple(user_ids))
        return cursor.fetchall()`,
  },
  "cpp-memory": {
    overallScore: 26,
    summary:
      "Severe memory safety bugs detected: heap buffer overflow, use-after-free, unbounded `strcpy`, and a memory leak on early return. Replacing raw `new[]`/`delete[]` with `std::vector<char>` or `std::string` eliminates all manual memory hazards.",
    categoryScores: {
      security: 20,
      reliability: 22,
      performance: 60,
      maintainability: 38,
    },
    findings: [
      {
        id: "cpp-1",
        severity: "Critical",
        category: "Security",
        line: 15,
        title: "Off-by-one heap buffer overflow in `fillPattern`",
        explanation:
          "The loop condition `i <= size` writes to `data[size]`, which is one byte past the allocated `new char[n]` buffer.",
        whyItMatters:
          "Heap buffer overflows corrupt adjacent allocator metadata and can lead to crashes or arbitrary code execution.",
        suggestion: "Use `< size` or `std::fill(data.begin(), data.end(), ch)`.",
      },
      {
        id: "cpp-2",
        severity: "Critical",
        category: "Reliability",
        line: 22,
        title: "Use-after-free in `releaseAndLog`",
        explanation:
          "`data[0]` is read immediately after `delete[] data` frees the underlying allocation.",
        whyItMatters:
          "Reading freed memory is undefined behavior in C++ and causes intermittent crashes or data corruption.",
        suggestion: "Read `data[0]` before freeing, or use RAII containers.",
      },
      {
        id: "cpp-3",
        severity: "Critical",
        category: "Security",
        line: 31,
        title: "Unbounded `std::strcpy` into fixed 16-byte buffer",
        explanation:
          "`std::strcpy(buf->data, input)` does not check the length of `input` against `buf->size` (16).",
        whyItMatters:
          "Any input of 16 or more characters overflows the heap buffer.",
        suggestion: "Use `std::string` or bounded `std::snprintf` / `std::strncpy`.",
      },
      {
        id: "cpp-4",
        severity: "Warning",
        category: "Reliability",
        line: 28,
        title: "Memory leak when `input` is null",
        explanation:
          "`buf` is heap-allocated on line 27 before checking `if (!input)`, so returning `-1` leaks `buf` and `buf->data`.",
        whyItMatters:
          "Repeated null inputs will steadily exhaust heap memory.",
        suggestion: "Validate `input` first and allocate on the stack or with `std::unique_ptr`.",
      },
      {
        id: "cpp-5",
        severity: "Suggestion",
        category: "Maintainability",
        line: 4,
        title: "Rule of Three/Five violation in `PacketBuffer`",
        explanation:
          "`PacketBuffer` manages a raw pointer without a destructor, copy constructor, or move constructor.",
        whyItMatters:
          "Copying a `PacketBuffer` causes double-free bugs. Using `std::vector<char>` provides safe RAII automatically.",
      },
    ],
    fixedCode: `#include <algorithm>
#include <cstring>
#include <iostream>
#include <string_view>
#include <vector>

class PacketBuffer {
public:
    explicit PacketBuffer(size_t n) : data_(n, '\\0') {}

    void fillPattern(char ch) {
        std::fill(data_.begin(), data_.end(), ch);
    }

    void copyFrom(std::string_view input) {
        const size_t count = std::min(input.size(), data_.size());
        std::copy_n(input.data(), count, data_.begin());
    }

    void logAndClear() {
        if (!data_.empty()) {
            std::cout << "Releasing buffer starting with: " << data_[0] << '\\n';
        }
        data_.clear();
    }

private:
    std::vector<char> data_;
};

int processPacket(const char* input) {
    if (!input) {
        return -1;
    }

    PacketBuffer buf(16);
    buf.copyFrom(input);
    buf.fillPattern('A');
    buf.logAndClear();
    return 0;
}`,
  },
  "js-race": {
    overallScore: 48,
    summary:
      "Concurrent `withdraw` calls suffer from a Time-of-Check to Time-of-Use (TOCTOU) race condition across the `await` boundary, allowing double-spending. Adding per-user mutex serialization, strict equality, and error handling fixes the issue.",
    categoryScores: {
      security: 40,
      reliability: 35,
      performance: 68,
      maintainability: 62,
    },
    findings: [
      {
        id: "js-1",
        severity: "Critical",
        category: "Reliability",
        line: 10,
        title: "TOCTOU race condition across `await fetchRemoteFee`",
        explanation:
          "`current` is read before `await fetchRemoteFee(amount)` and written back afterward. Two concurrent calls both read `100` and overwrite each other, allowing a user with 100 to withdraw 120.",
        whyItMatters:
          "In financial or inventory systems, this causes double-spending and negative/corrupted balances.",
        suggestion:
          "Serialize operations per `userId` using a promise queue/lock and re-read the balance inside the critical section.",
      },
      {
        id: "js-2",
        severity: "Warning",
        category: "Reliability",
        line: 22,
        title: "Missing `.catch()` / `try-catch` on `Promise.all`",
        explanation:
          "If either withdrawal throws `Insufficient funds`, `Promise.all` rejects with an unhandled promise rejection.",
        whyItMatters:
          "Unhandled rejections crash modern Node.js processes or silently fail in browsers.",
        suggestion: "Use `Promise.allSettled` or wrap `await Promise.all(...)` in `try/catch`.",
      },
      {
        id: "js-3",
        severity: "Warning",
        category: "Reliability",
        line: 10,
        title: "Missing validation for negative or zero `amount`",
        explanation:
          "If `amount <= 0` or `NaN`, `withdraw` could credit funds to the account instead of debiting them.",
        whyItMatters:
          "Input validation prevents inverted financial transactions.",
        suggestion: "Guard with `if (!Number.isFinite(amount) || amount <= 0)`.",
      },
      {
        id: "js-4",
        severity: "Suggestion",
        category: "Maintainability",
        line: 11,
        title: "Use strict equality (`===`) instead of `==`",
        explanation:
          "`current == undefined` coerces `null` and `undefined` loosely; `current === undefined` or `!balances.has(userId)` is clearer.",
        whyItMatters:
          "Avoids unexpected type coercion bugs and satisfies standard ESLint rules.",
      },
    ],
    fixedCode: `const balances = new Map([["user_1", 100]]);
const userLocks = new Map();

async function withUserLock(userId, task) {
  const prev = userLocks.get(userId) ?? Promise.resolve();
  const next = prev.then(task, task);
  userLocks.set(userId, next);
  try {
    return await next;
  } finally {
    if (userLocks.get(userId) === next) {
      userLocks.delete(userId);
    }
  }
}

async function fetchRemoteFee(amount) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(amount * 0.02), 50);
  });
}

async function withdraw(userId, amount) {
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new RangeError("Withdrawal amount must be a positive number");
  }

  return withUserLock(userId, async () => {
    const fee = await fetchRemoteFee(amount);
    const current = balances.get(userId);
    const totalDebit = amount + fee;

    if (current === undefined || current < totalDebit) {
      throw new Error("Insufficient funds");
    }

    const nextBalance = Number((current - totalDebit).toFixed(2));
    balances.set(userId, nextBalance);
    return nextBalance;
  });
}

(async () => {
  const results = await Promise.allSettled([
    withdraw("user_1", 60),
    withdraw("user_1", 60),
  ]);
  console.log("Withdrawal outcomes:", results);
})();`,
  },
};

function matchesFocus(finding: ReviewFinding, focuses: ReviewFocus[]): boolean {
  if (focuses.length === 0) return true;
  if (finding.category === "Security" && focuses.includes("security")) return true;
  if (finding.category === "Reliability" && focuses.includes("bugs")) return true;
  if (finding.category === "Performance" && focuses.includes("performance")) return true;
  if (finding.category === "Maintainability" && focuses.includes("style")) return true;
  return false;
}

export function runDemoReview(
  code: string,
  language: SupportedLanguage,
  focuses: ReviewFocus[]
): CodeReviewResult {
  const normalized = code.trim();
  const matchedPreset = CODE_PRESETS.find(
    (preset) => preset.code.trim() === normalized
  );

  if (matchedPreset && PRESET_REVIEWS[matchedPreset.id]) {
    const base = PRESET_REVIEWS[matchedPreset.id];
    const filteredFindings = base.findings.filter((f) => matchesFocus(f, focuses));
    return {
      ...base,
      findings: filteredFindings.length > 0 ? filteredFindings : base.findings,
      mode: "demo",
      modelUsed: "Demo Mode (Local Static Analyzer)",
    };
  }

  // Heuristic static analysis fallback for custom user code in Demo Mode
  const lines = code.split(/\r?\n/);
  const findings: ReviewFinding[] = [];

  lines.forEach((lineText, idx) => {
    const lineNum = idx + 1;
    const trimmed = lineText.trim();

    if (/\beval\s*\(/.test(trimmed) || /\bexec\s*\(/.test(trimmed)) {
      findings.push({
        id: `demo-eval-${lineNum}`,
        severity: "Critical",
        category: "Security",
        line: lineNum,
        title: "Dynamic code execution (`eval`/`exec`) detected",
        explanation:
          "Executing dynamically constructed strings allows arbitrary code injection if any part of the input is user-controlled.",
        whyItMatters:
          "Attackers can achieve full remote code execution inside your runtime.",
        suggestion: "Replace with safe data parsing (e.g. `JSON.parse`) or explicit dispatch maps.",
      });
    }

    if (/SELECT\s+.+\+\s*|f["']SELECT\s+/i.test(trimmed)) {
      findings.push({
        id: `demo-sqli-${lineNum}`,
        severity: "Critical",
        category: "Security",
        line: lineNum,
        title: "Potential SQL injection via string concatenation",
        explanation:
          "Building SQL queries using string interpolation or concatenation can expose the database to injection attacks.",
        whyItMatters:
          "Parameterized queries separate SQL structure from untrusted data.",
        suggestion: "Use prepared statements with bound parameters.",
      });
    }

    if (/console\.log\(|System\.out\.println\(|fmt\.Println\(/.test(trimmed)) {
      findings.push({
        id: `demo-log-${lineNum}`,
        severity: "Suggestion",
        category: "Maintainability",
        line: lineNum,
        title: "Debug print statement in code",
        explanation:
          "Direct stdout logging is harder to filter, correlate, or disable in production environments.",
        whyItMatters:
          "Structured loggers support log levels, redaction, and observability pipelines.",
        suggestion: "Use a structured logger or remove temporary debug output.",
      });
    }

    if (/TODO|FIXME|HACK/.test(trimmed)) {
      findings.push({
        id: `demo-todo-${lineNum}`,
        severity: "Warning",
        category: "Maintainability",
        line: lineNum,
        title: "Unresolved TODO/FIXME marker",
        explanation:
          "Pending work or temporary workarounds remain in this file.",
        whyItMatters:
          "Unresolved markers often hide edge cases or incomplete error handling.",
      });
    }

    if (/:\s*any\b/.test(trimmed) && language === "typescript") {
      findings.push({
        id: `demo-any-${lineNum}`,
        severity: "Warning",
        category: "Maintainability",
        line: lineNum,
        title: "Explicit `any` type weakens TypeScript safety",
        explanation:
          "Using `any` disables compile-time type checking for this value and downstream callers.",
        whyItMatters:
          "Prefer `unknown` with type narrowing or a concrete interface.",
      });
    }
  });

  if (findings.length === 0) {
    findings.push({
      id: "demo-clean-1",
      severity: "Suggestion",
      category: "Maintainability",
      line: 1,
      title: "Add unit tests & edge-case assertions (Demo Mode)",
      explanation:
        "No obvious static anti-patterns were matched by the local Demo Mode analyzer. Add a Gemini API key in Settings for deep semantic AI analysis.",
      whyItMatters:
        "Automated tests and AI semantic review catch subtle business-logic and concurrency issues beyond pattern matching.",
    });
  }

  const criticalCount = findings.filter((f) => f.severity === "Critical").length;
  const warningCount = findings.filter((f) => f.severity === "Warning").length;
  const score = Math.max(25, 92 - criticalCount * 24 - warningCount * 10);

  return {
    overallScore: score,
    summary:
      "Reviewed in Demo Mode using local static heuristics. Add a Gemini API key in Settings (or set GEMINI_API_KEY) for full AI-powered semantic review and automated refactoring.",
    categoryScores: {
      security: Math.max(25, 95 - criticalCount * 25),
      reliability: Math.max(35, 90 - warningCount * 12 - criticalCount * 15),
      performance: 84,
      maintainability: Math.max(45, 88 - findings.length * 5),
    },
    findings,
    fixedCode: code,
    mode: "demo",
    modelUsed: "Demo Mode (Local Static Analyzer)",
  };
}
