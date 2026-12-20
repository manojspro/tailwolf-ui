# smooth-stream-md

Short-name alias for [`@tailwolf-ui/smooth-stream-md`](https://www.npmjs.com/package/@tailwolf-ui/smooth-stream-md) — flicker-free, XSS-safe, zero-bloat (`7.74 KB` min+gzip, `0` runtime deps) React + Tailwind streaming Markdown renderer with `useSmartAutoScroll` and **6 AI-inspired themes**.

Part of **[TailWolf UI](https://tailwolf.pages.dev)**.

## Why Install?

- **Identical exports, zero duplicate code:** Thin re-export wrapper around `@tailwolf-ui/smooth-stream-md`.
- **Replaces 100+ KB Markdown chains:** Zero `react-markdown`, zero `remark`, zero `dangerouslySetInnerHTML`.
- **Pairs with the 3-Piece AI Chat Trio (`17.45 KB` total):** Use alongside `ai-thought-box` and `ai-prompt-box`.

## Install & Quick Start

```bash
pnpm add smooth-stream-md
```

```tsx
import { SmoothStreamMD } from "smooth-stream-md";

<SmoothStreamMD content="{streamedText}" isStreaming="{true}" theme="claude" />;
```

## Links

- **Live Flicker-Race Playground:** [https://tailwolf.pages.dev/components/smooth-stream-md](https://tailwolf.pages.dev/components/smooth-stream-md)
- **Main Scoped Package & Full Docs:** [https://www.npmjs.com/package/@tailwolf-ui/smooth-stream-md](https://www.npmjs.com/package/@tailwolf-ui/smooth-stream-md)
- **Copy-Paste Registry JSON:** [https://tailwolf.pages.dev/r/smooth-stream-md.json](https://tailwolf.pages.dev/r/smooth-stream-md.json)

_TailWolf UI is an independent open-source project and is not affiliated with Tailwind Labs Inc., OpenAI, Anthropic, Google, DeepSeek, or Perplexity._
