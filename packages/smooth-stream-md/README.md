# SmoothStreamMD — Flicker-Free, XSS-Safe, Zero-Bloat (`7.74 KB`) React + Tailwind Streaming Markdown Renderer

Stream LLM Markdown at 60fps with **`0` runtime dependencies** (`7.74 KB` min+gzip) — no `react-markdown`, no `remark`/`rehype` bloat, no `dangerouslySetInnerHTML`, and **6 matching AI themes**.

Part of **[TailWolf UI](https://tailwolf.pages.dev)** — Lightweight, Zero-Bloat React + Tailwind UI Pack for the AI Era.

[![npm version](https://img.shields.io/npm/v/@tailwolf-ui/smooth-stream-md.svg)](https://www.npmjs.com/package/@tailwolf-ui/smooth-stream-md)
[![bundle size](https://img.shields.io/bundlephobia/minzip/@tailwolf-ui/smooth-stream-md)](https://bundlephobia.com/package/@tailwolf-ui/smooth-stream-md)
[![license](https://img.shields.io/npm/l/@tailwolf-ui/smooth-stream-md.svg)](./LICENSE)

- **Live Split-Screen Flicker Race Playground:** https://tailwolf.pages.dev/components/smooth-stream-md
- **Copy-Paste Registry JSON:** https://tailwolf.pages.dev/r/smooth-stream-md.json
- **AI / Vibe-Coding Docs (`llms.txt`):** https://tailwolf.pages.dev/llms/components/smooth-stream-md.txt
- **Short Alias Package:** `smooth-stream-md` (identical exports)
- **Works With:** React 18 & 19, Next.js (App Router & Pages Router), Vite, Remix / React Router, Astro, and Tailwind CSS v3 & v4.

---

## Why Install `@tailwolf-ui/smooth-stream-md`?

Standard Markdown libraries (`react-markdown` + `remark-gfm` + `rehype-highlight`) easily add **100–250+ KB** to your bundle and weren't built for token-by-token LLM streams—so half-typed `**bold`, `[links](https://...`, and unclosed ` ```ts ` fences flash broken syntax and re-render the entire message on every incoming token.

- **`7.74 KB` min+gzip, `0` runtime dependencies** — replaces heavy Markdown + plugin chains.
- **Stream-Tail Auto-Repair (`repairStreamingMarkdown`)** — cleanly closes partial bold/italic/strikethrough, incomplete links, GFM tables, and open code fences while `isStreaming={true}`.
- **Frozen Completed Blocks (`React.memo`)** — completed paragraphs, lists, tables, and code blocks stay frozen; only the active bottom block re-renders per token.
- **XSS-Safe by Design** — 100% pure React elements (zero `dangerouslySetInnerHTML`) with strict URL sanitization (`sanitizeMarkdownUrl`) blocking `javascript:`, `data:`, and `vbscript:`.
- **Built-In Code Copy Button & `useSmartAutoScroll`** — one-click copy on every fenced code block, `renderCodeBlock` escape hatch for Shiki/Prism, and an SSR-safe auto-scroll hook that stops pulling down the instant the user scrolls up.
- **6 Matching AI Themes** — `minimal`, `deepseek`, `chatgpt`, `claude`, `gemini`, `perplexity` (plus tree-shakeable single-theme exports via `themePreset`).

---

## Real-World Use Cases

- **AI Chatbots & Copilots:** Render live OpenAI, Anthropic, Gemini, or Vercel AI SDK (`useChat`) token streams without layout jitter.
- **Coding Assistants & Documentation Agents:** Stream multi-language fenced code blocks with built-in Copy buttons and GFM comparison tables.
- **Local LLM / Ollama / vLLM Web UIs:** Keep fast local apps snappy at 60fps even on long 3,000-word streamed responses.
- **AI Search & Summarizers:** Display structured headings, bullet lists, blockquotes, and sanitized external links safely.

---

## How It Compares to Popular Alternatives

| Feature                             | `@tailwolf-ui/smooth-stream-md` |  `react-markdown` + `remark-gfm`   | `marked` / `markdown-it` + HTML |   `assistant-ui` Markdown    |
| :---------------------------------- | :-----------------------------: | :--------------------------------: | :-----------------------------: | :--------------------------: |
| **Bundle Size (min+gzip)**          |          **`7.74 KB`**          |     ~45–150+ KB (with plugins)     |     ~15–40 KB (+ DOMPurify)     | Full runtime + markdown deps |
| **Runtime Dependencies**            |             **`0`**             | 20+ (`unified`, `remark`, `mdast`) |        1–3 (+ sanitizer)        |           Multiple           |
| **Partial Stream-Tail Repair**      |          **Built-in**           |     No (flickers on half-tags)     |   No (flickers on half-tags)    |       Partial / plugin       |
| **Frozen-Block `React.memo`**       |      **Built-in (60fps)**       |   Re-parses full doc by default    |      Re-parses full string      |          Supported           |
| **Zero `dangerouslySetInnerHTML`**  |      **Yes (Pure React)**       |                Yes                 |      No (needs DOMPurify)       |             Yes              |
| **Built-In `useSmartAutoScroll`**   |          **Included**           |         No (extra package)         |               No                |     Included in runtime      |
| **6 Matching AI Themes + Copy Btn** |          **Built-in**           |    Manual CSS + custom renderer    |             Manual              |       1 default theme        |

---

## Install

```bash
pnpm add @tailwolf-ui/smooth-stream-md
# or short alias:
pnpm add smooth-stream-md
```

### Tailwind CSS Setup

**Tailwind CSS v4** — add `@source` once in your global CSS:

```css
@import "tailwindcss";
@source "../node_modules/@tailwolf-ui/smooth-stream-md/dist";
```

**Tailwind CSS v3** — add the dist path to `content` in `tailwind.config.js`:

```js
content: [
	"./src/**/*.{ts,tsx}",
	"./node_modules/@tailwolf-ui/smooth-stream-md/dist/**/*.{js,cjs}",
];
```

---

## Quick Start

```tsx
"use client";

import {
	SmoothStreamMD,
	useSmartAutoScroll,
} from "@tailwolf-ui/smooth-stream-md";

export function StreamingReply({
	content,
	isStreaming,
}: {
	content: string;
	isStreaming: boolean;
}) {
	const { containerRef } = useSmartAutoScroll({
		trigger: content,
		enabled: isStreaming,
	});

	return (
		<div ref={containerRef} className="max-h-[480px] overflow-y-auto">
			<SmoothStreamMD
				content="{content}"
				isStreaming="{isStreaming}"
				theme="claude"
			/>
		</div>
	);
}
```

---

## Complete the 3-Piece TailWolf AI Chat Trio (`17.45 KB` Total, `0` Deps)

| Package                                                                                    | Role                                               | Size (min+gzip) | Deps |
| :----------------------------------------------------------------------------------------- | :------------------------------------------------- | :-------------: | :--: |
| [`@tailwolf-ui/ai-thought-box`](https://www.npmjs.com/package/@tailwolf-ui/ai-thought-box) | Collapsible reasoning & live stopwatch             |    `3.80 KB`    | `0`  |
| **`@tailwolf-ui/smooth-stream-md`**                                                        | Flicker-free, XSS-safe streaming Markdown          |    `7.74 KB`    | `0`  |
| [`@tailwolf-ui/ai-prompt-box`](https://www.npmjs.com/package/@tailwolf-ui/ai-prompt-box)   | Auto-grow prompt bar, paste chips, `/slash` & Stop |    `5.91 KB`    | `0`  |

---

## Disclaimer & License

_TailWolf UI is an independent open-source project and is not affiliated with Tailwind Labs Inc., OpenAI, Anthropic, Google, DeepSeek, or Perplexity._

MIT © [Manoj](https://github.com/manojspro)
