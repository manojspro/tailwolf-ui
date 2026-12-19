# ai-thought-box

Short-name alias for [`@tailwolf-ui/ai-thought-box`](https://www.npmjs.com/package/@tailwolf-ui/ai-thought-box) — zero-bloat (`3.80 KB` min+gzip, `0` runtime deps) React + Tailwind AI reasoning & thinking accordion with a hydration-safe stopwatch and **6 AI-inspired themes** (`claude`, `chatgpt`, `gemini`, `deepseek`, `perplexity`, `minimal`).

Part of **[TailWolf UI](https://tailwolf.pages.dev)**.

## Why Install?

- **Identical exports, zero duplicate code:** Thin re-export wrapper around `@tailwolf-ui/ai-thought-box`.
- **Drop-in standalone:** No Radix, no Framer Motion, no Lucide, no shadcn/ui lock-in.
- **Pairs with the 3-Piece AI Chat Trio (`17.45 KB` total):** Use alongside `smooth-stream-md` and `ai-prompt-box`.

## Install & Quick Start

```bash
pnpm add ai-thought-box
```

```tsx
import { AiThoughtBox } from "ai-thought-box";

<AiThoughtBox status="thinking" theme="claude">
  Analyzing your prompt and checking edge cases...
</AiThoughtBox>;
```

## Links

- **Live Playground & 6-Theme Customizer:** https://tailwolf.pages.dev/components/ai-thought-box
- **Main Scoped Package & Full Docs:** https://www.npmjs.com/package/@tailwolf-ui/ai-thought-box
- **Copy-Paste Registry JSON:** https://tailwolf.pages.dev/r/ai-thought-box.json

*TailWolf UI is an independent open-source project and is not affiliated with Tailwind Labs Inc., OpenAI, Anthropic, Google, DeepSeek, or Perplexity.*
