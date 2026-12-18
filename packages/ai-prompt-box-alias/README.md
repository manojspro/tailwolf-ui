# ai-prompt-box

Short-name alias for [`@tailwolf-ui/ai-prompt-box`](https://www.npmjs.com/package/@tailwolf-ui/ai-prompt-box) — zero-bloat (`5.91 KB` min+gzip, `0` runtime deps) React + Tailwind AI chat prompt bar with auto-grow, iOS/IME safety, screenshot paste chips, `/slash` commands, Send ↔ Stop controls, and **6 AI-inspired themes**.

Part of **[TailWolf UI](https://tailwolf.pages.dev)**.

## Why Install?

- **Identical exports, zero duplicate code:** Thin re-export wrapper around `@tailwolf-ui/ai-prompt-box`.
- **Drop-in standalone:** Zero Radix, zero Floating UI, zero Framer Motion, zero Lucide.
- **Pairs with the 3-Piece AI Chat Trio (`17.45 KB` total):** Use alongside `ai-thought-box` and `smooth-stream-md`.

## Install & Quick Start

```bash
pnpm add ai-prompt-box
```

```tsx
import { AiPromptBox } from "ai-prompt-box";

<AiPromptBox onSubmit="{({" text> console.log(text)} theme="claude" />;
```

## Links

- **Live 3-Piece AI Chat Trio Playground:** [https://tailwolf.pages.dev/components/ai-prompt-box](https://tailwolf.pages.dev/components/ai-prompt-box)
- **Main Scoped Package & Full Docs:** [https://www.npmjs.com/package/@tailwolf-ui/ai-prompt-box](https://www.npmjs.com/package/@tailwolf-ui/ai-prompt-box)
- **Copy-Paste Registry JSON:** [https://tailwolf.pages.dev/r/ai-prompt-box.json](https://tailwolf.pages.dev/r/ai-prompt-box.json)

_TailWolf UI is an independent open-source project and is not affiliated with Tailwind Labs Inc., OpenAI, Anthropic, Google, DeepSeek, or Perplexity._
