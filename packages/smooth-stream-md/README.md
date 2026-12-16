# SmoothStreamMD — Flicker-Free, XSS-Safe, Zero-Bloat React + Tailwind Streaming Markdown Renderer

Stream LLM Markdown at 60fps with **0 runtime dependencies** (`7.74 KB` min+gzip) — no `react-markdown`, no `remark`, no `dangerouslySetInnerHTML`, and 6 matching AI themes.

Part of **[TailWolf UI](https://tailwolf.pages.dev)** — Lightweight, Zero-Bloat React + Tailwind UI Pack for the AI Era.

[![npm version](https://img.shields.io/npm/v/@tailwolf-ui/smooth-stream-md.svg)](https://www.npmjs.com/package/@tailwolf-ui/smooth-stream-md)
[![bundle size](https://img.shields.io/bundlephobia/minzip/@tailwolf-ui/smooth-stream-md)](https://bundlephobia.com/package/@tailwolf-ui/smooth-stream-md)
[![license](https://img.shields.io/npm/l/@tailwolf-ui/smooth-stream-md.svg)](./LICENSE)

- **Live Flicker-Race Playground:** https://tailwolf.pages.dev/components/smooth-stream-md
- **Short Alias Package:** `smooth-stream-md` (identical exports)
- **Works With:** React 18 & 19, Next.js (App Router & Pages Router), Vite, Remix / React Router, Astro, and Tailwind CSS v3 & v4.

---

## Why `SmoothStreamMD`?

- **`7.74 KB` min+gzip, `0` runtime dependencies** — replaces 100–250+ KB of `react-markdown` + `remark-gfm` + icon packs.
- **Stream-tail repair (`repairStreamingMarkdown`)** — cleanly closes half-typed code fences, bold/italic/strikethrough markers, partial `[links](https://...`, and GFM table separators while `isStreaming={true}`.
- **Frozen completed blocks (`React.memo`)** — only the active bottom block re-parses per incoming token, keeping long streams at 60fps.
- **XSS-safe by design** — 100% pure React element tree (zero `dangerouslySetInnerHTML`) with strict URL sanitization (`sanitizeMarkdownUrl`) blocking `javascript:`, `data:`, and `vbscript:`.
- **Built-in code block Copy button** + `renderCodeBlock` escape hatch for Shiki/Prism.
- **SSR-safe `useSmartAutoScroll` hook** — follows the stream smoothly and releases immediately when the user scrolls up.
- **6 matching AI themes** (`minimal`, `deepseek`, `chatgpt`, `claude`, `gemini`, `perplexity`) that pair directly with `@tailwolf-ui/ai-thought-box` and `@tailwolf-ui/ai-prompt-box`.

---

## Install

```bash
pnpm add @tailwolf-ui/smooth-stream-md
# or short alias:
pnpm add smooth-stream-md
```
