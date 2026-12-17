# AI Code Reviewer

An AI-powered static analysis, security auditing, and automated refactoring workspace built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, and **Google Gemini**.

<!-- Preview Screenshot: Drop a screenshot at ./public/preview.png and uncomment the line below to display it:
![AI Code Reviewer Workspace](./public/preview.png)
-->

## Key Features

- **Split-Pane Developer Workspace:** Clean dark-mode interface featuring a syntax-highlighted **Monaco Editor** (`@monaco-editor/react`), line numbers, `Ctrl/Cmd + Enter` run shortcut, multi-language support (**Python**, **JavaScript**, **TypeScript**, **C++**, **Java**, **Go**), and direct file upload (`.py`, `.js`, `.ts`, `.cpp`, `.java`, `.go`).
- **Built-In Sample Buggy Code Presets:** Test the reviewer in one click with realistic vulnerable/buggy snippets:
  - **SQL Injection (Python):** Unsafe query interpolation & plaintext password comparison.
  - **Memory & Bounds Bug (C++):** Heap buffer overflow, use-after-free, and memory leak.
  - **Async Race Condition (JavaScript):** TOCTOU concurrent balance mutation & unhandled rejections.
- **Customizable Review Focus Toggles:** Filter analysis priorities across **Bugs**, **Security**, **Performance**, and **Code Style**.
- **0–100 Quality Score Ring:** Visual SVG progress ring paired with category score breakdowns for **Security**, **Reliability**, **Performance**, and **Maintainability**.
- **Categorized Findings:** Filterable issue cards grouped by severity (`Critical`, `Warning`, `Suggestion`) with clickable line-number jump links, clear explanations, and **"Why it matters"** context.
- **Refactored Code Diff View:** Inspect changes in **Unified Diff**, **Side-by-Side Diff**, or **Fixed Code** mode with a one-click **Copy Fixed Code** button.
- **Demo Mode & Flexible Gemini API Key Support:** Works out of the box in **Demo Mode** with no configuration required, or uses Google Gemini (`gemini-2.5-flash`) via `GEMINI_API_KEY` in `.env.local` or a user-supplied key entered in the in-app **API Key / Demo** modal.
- **Local Review History & Markdown Export:** Automatically saves past reviews in `localStorage` via a collapsible **History** drawer and exports any review as a clean `.md` report.

## Tech Stack

- **Framework:** Next.js (`^15.3.0`, App Router) & React (`^19.0.0`)
- **Language:** TypeScript (`^5.8.2`)
- **Styling:** Tailwind CSS (`^4.1.3`) & `@tailwindcss/postcss`
- **Code Editor:** `@monaco-editor/react` (`^4.7.0`)
- **AI SDK:** `@google/genai` (`^1.0.0`)
- **Diffing & Icons:** `diff` (`^7.0.0`), `lucide-react` (`^0.487.0`)

## Getting Started

1. **Clone the repository:**
   ```bash
   git clone https://github.com/saptarshi-aiml/AI-Code-Reviewer.git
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
   > **Note:** Leaving `GEMINI_API_KEY` unset enables **Demo Mode** automatically. You can also provide your own Gemini API key directly in the app's **Settings** modal.

4. **Start the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

## License

This project is licensed under the **MIT License** — © [Saptarshi Das](https://github.com/saptarshi-aiml).
