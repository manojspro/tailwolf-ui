# AiThoughtBox — Zero-Bloat (`3.80 KB`) React + Tailwind AI Reasoning & Thinking Accordion

A feather-light, accessible collapsible reasoning box for AI & LLM apps with a **hydration-safe live stopwatch**, **smooth pure-CSS Grid animation**, and **6 swappable AI-inspired themes** (`claude`, `chatgpt`, `gemini`, `deepseek`, `perplexity`, `minimal`) — in **`3.80 KB` min+gzip** with **`0` runtime dependencies**.

Part of **[TailWolf UI](https://tailwolf.pages.dev)** — Lightweight, Zero-Bloat React + Tailwind UI Pack for the AI Era.

[![npm version](https://img.shields.io/npm/v/@tailwolf-ui/ai-thought-box.svg)](https://www.npmjs.com/package/@tailwolf-ui/ai-thought-box)
[![bundle size](https://img.shields.io/bundlephobia/minzip/@tailwolf-ui/ai-thought-box)](https://bundlephobia.com/package/@tailwolf-ui/ai-thought-box)
[![license](https://img.shields.io/npm/l/@tailwolf-ui/ai-thought-box.svg)](./LICENSE)

- **Live Interactive Playground:** https://tailwolf.pages.dev/components/ai-thought-box
- **Copy-Paste Registry JSON:** https://tailwolf.pages.dev/r/ai-thought-box.json
- **AI / Vibe-Coding Docs (`llms.txt`):** https://tailwolf.pages.dev/llms/components/ai-thought-box.txt
- **Short Alias Package:** `ai-thought-box` (identical exports)
- **Works With:** React 18 & 19, Next.js (App Router & Pages Router), Vite, Remix / React Router, Astro, and Tailwind CSS v3 & v4.

---

## Why Install `@tailwolf-ui/ai-thought-box`?

Reasoning models (DeepSeek R1, Claude, OpenAI o-series, Gemini Thinking) stream `<think>` traces before their final answer. Building a clean, flicker-free thinking accordion from scratch means fighting Next.js SSR timer hydration mismatches, jerky `max-height` CSS hacks, and accessibility attributes—while full chat frameworks force you to adopt their entire runtime or install Radix + Framer Motion + Lucide.

- **`3.80 KB` min+gzip, `0` runtime dependencies** — drop it into any React + Tailwind app with zero dependency hell.
- **6 Iconic AI-Inspired Themes** — switch `theme="claude" | "chatgpt" | "gemini" | "deepseek" | "perplexity" | "minimal"` in one prop (or import a single theme preset for optimal tree-shaking).
- **Hydration-Safe Live Stopwatch** — tracks elapsed thinking time (`Thought for 4.2s`) cleanly without Next.js SSR mismatch warnings.
- **Pure-CSS 60fps Collapse** — smooth CSS Grid row transitions with strict `prefers-reduced-motion` support (zero Framer Motion).
- **Next.js App Router Ready** — `"use client";` preserved on line 1, dual ESM/CJS exports, and strict TypeScript types.

---

## Real-World Use Cases

- **Reasoning & Chain-of-Thought Displays:** Stream DeepSeek `<think>`, Claude Extended Thinking, or OpenAI reasoning traces cleanly above the final reply.
- **AI Agent & Tool-Call Timelines:** Show multi-step agent progress (_"Searching docs..."_, _"Running SQL query..."_) that auto-collapses once the answer arrives.
- **RAG & Research Assistants:** Present Perplexity-style step checklists without cluttering the main chat bubble.
- **Local LLM / Ollama Frontends:** Give lightweight local chat UIs a polished Claude/DeepSeek feel in under 4 KB.

---

## How It Compares to Popular Alternatives

| Feature                              | `@tailwolf-ui/ai-thought-box` |      AI Elements (shadcn/ui)      |         `assistant-ui`         |       `prompt-kit`       |    DIY Accordion     |
| :----------------------------------- | :---------------------------: | :-------------------------------: | :----------------------------: | :----------------------: | :------------------: |
| **Bundle Size (min+gzip)**           |         **`3.80 KB`**         | Depends on shadcn + Radix/Base UI | Full chat runtime (~30–60+ KB) | Depends on shadcn + deps | ~1–2 KB (grows fast) |
| **Runtime Dependencies**             |            **`0`**            |      Radix / Base UI + icons      |     Multiple runtime pkgs      |  shadcn / Radix + icons  |          0           |
| **Framework / Runtime Lock-In**      |     **None (Standalone)**     |          shadcn/ui setup          |      assistant-ui runtime      |     shadcn/ui setup      |         None         |
| **6 Built-In AI Themes**             |    **Yes (Dark + Light)**     |          1 default style          |        1 default theme         |     1 default style      |        Manual        |
| **Hydration-Safe Stopwatch**         |         **Built-in**          |          Manual / custom          |            Partial             |         Partial          |        Manual        |
| **Zero-JS CSS Grid Collapse**        | **Built-in + Reduced Motion** |        Animation dep / CSS        |         Runtime / CSS          |   Animation dep / CSS    |        Manual        |
| **npm + Registry JSON + `llms.txt`** |           **All 3**           |          CLI copy-paste           |           npm + CLI            |      CLI copy-paste      |          —           |

---

## Install

```bash
pnpm add @tailwolf-ui/ai-thought-box
# or short alias:
pnpm add ai-thought-box
```

### Tailwind CSS Setup

**Tailwind CSS v4** — add `@source` once in your global CSS so Tailwind scans the package classes:

```css
@import "tailwindcss";
@source "../node_modules/@tailwolf-ui/ai-thought-box/dist";
```

**Tailwind CSS v3** — add the dist path to `content` in `tailwind.config.js`:

```js
content: [
	"./src/**/*.{ts,tsx}",
	"./node_modules/@tailwolf-ui/ai-thought-box/dist/**/*.{js,cjs}",
];
```

---

## Quick Start

```tsx
"use client";

import { AiThoughtBox } from "@tailwolf-ui/ai-thought-box";

export function ReasoningStep({ isThinking, thoughts }: { isThinking: boolean; thoughts: string }) {
  return (
    <AiThoughtBox "done"} "thinking" : ? status="{isThinking" theme="claude">
      {thoughts}
    </AiThoughtBox>
  );
}
```

---

## Complete the 3-Piece TailWolf AI Chat Trio (`17.45 KB` Total, `0` Deps)

All 3 components share the exact same **6 AI themes** (`minimal`, `deepseek`, `chatgpt`, `claude`, `gemini`, `perplexity`):

| Package                                                                                        | Role                                               | Size (min+gzip) | Deps |
| :--------------------------------------------------------------------------------------------- | :------------------------------------------------- | :-------------: | :--: |
| **`@tailwolf-ui/ai-thought-box`**                                                              | Collapsible reasoning & live stopwatch             |    `3.80 KB`    | `0`  |
| [`@tailwolf-ui/smooth-stream-md`](https://www.npmjs.com/package/@tailwolf-ui/smooth-stream-md) | Flicker-free, XSS-safe streaming Markdown          |    `7.74 KB`    | `0`  |
| [`@tailwolf-ui/ai-prompt-box`](https://www.npmjs.com/package/@tailwolf-ui/ai-prompt-box)       | Auto-grow prompt bar, paste chips, `/slash` & Stop |    `5.91 KB`    | `0`  |

---

## Disclaimer & License

_TailWolf UI is an independent open-source project and is not affiliated with Tailwind Labs Inc., OpenAI, Anthropic, Google, DeepSeek, or Perplexity._

MIT © [Manoj](https://github.com/manojspro)
