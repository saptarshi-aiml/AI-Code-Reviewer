# AI Code Reviewer

A developer-focused, full-stack **AI Code Reviewer** web application built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Monaco Editor**, and the **Google Gemini SDK (`@google/genai`)**.

It analyzes source code for bugs, security vulnerabilities, performance bottlenecks, and maintainability issues—returning structured quality scores, line-level findings, and a refactored diff with one-click copy and Markdown export.

## Key Features

- **Developer Split-Pane Workspace:** Dark-themed UI with crisp monospace typography (`JetBrains Mono`), subtle cyan/emerald accents, and keyboard shortcut support (`Ctrl/Cmd + Enter` to run a review).
- **Monaco Code Editor:** Syntax-highlighted editor with line numbers supporting **Python**, **JavaScript**, **TypeScript**, **C++**, **Java**, and **Go**.
- **File Upload & One-Click Buggy Presets:** Upload `.py`, `.js`, `.ts`, `.cpp`, `.java`, or `.go` files directly, or test immediately with 3 built-in presets:
  - SQL Injection & Weak Auth (`Python`)
  - Heap Buffer Overflow & Use-After-Free (`C++`)
  - Async TOCTOU Race Condition (`JavaScript`)
- **Configurable Review Focus:** Toggle **Bugs**, **Security**, **Performance**, and **Code Style** before running analysis.
- **Structured AI Backend (`/api/review`):**
  - Powered by `@google/genai` (`gemini-2.5-flash`) with strict JSON schema output.
  - Supports server-side `GEMINI_API_KEY` or a user-supplied key via the **Settings** modal (`localStorage` + `x-gemini-api-key` header).
  - Includes a realistic **Demo Mode** fallback when no API key is configured so visitors can test the app immediately.
- **Interactive Results Dashboard:**
  - **Overall Quality Score (0–100)** SVG progress ring + category breakdown (*Security*, *Reliability*, *Performance*, *Maintainability*).
  - **Filterable Findings:** Filter by `Critical`, `Warning`, or `Suggestion`, with clickable line-number links that jump directly to the corresponding line in Monaco.
  - **Unified & Side-by-Side Diff Viewer:** Inspect refactored code changes and copy the fixed code in one click.
  - **History Drawer & Markdown Export:** Reviews are saved locally in `localStorage` and can be exported as clean `.md` reports.

## Tech Stack

- **Framework:** Next.js 15 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS v4
- **Editor:** `@monaco-editor/react`
- **AI SDK:** `@google/genai`
- **Diffing & Icons:** `diff`, `lucide-react`

## Local Setup

1. **Clone the repository and navigate into the app directory:**
   ```bash
   git clone <your-repo-url>
   cd AI-Code-Reviewer
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables (optional):**
   Copy `.env.example` to `.env.local` and add your Google Gemini API key:
   ```bash
   cp .env.example .env.local
   ```
   ```env
   GEMINI_API_KEY=your_api_key_here
   ```
   > **Note:** If `GEMINI_API_KEY` is omitted, the app automatically runs in **Demo Mode**, or users can enter their own Gemini API key in the in-app **Settings** modal.

4. **Start the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

5. **Production build:**
   ```bash
   npm run build
   npm start
   ```
