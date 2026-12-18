# AiPromptBox — The Snappiest Zero-Bloat (`5.91 KB`) AI Chat Input with 6 AI Themes including Claude, ChatGPT & Gemini

Auto-growing input, screenshot paste chips, `/slash` commands, and Send-to-Stop controls — in **6 swappable AI themes** with **`0` runtime dependencies** (`5.91 KB` min+gzip).

Part of **[TailWolf UI](https://tailwolf.pages.dev)** — Lightweight, Zero-Bloat React + Tailwind UI Pack for the AI Era.

[![npm version](https://img.shields.io/npm/v/@tailwolf-ui/ai-prompt-box.svg)](https://www.npmjs.com/package/@tailwolf-ui/ai-prompt-box)
[![bundle size](https://img.shields.io/bundlephobia/minzip/@tailwolf-ui/ai-prompt-box)](https://bundlephobia.com/package/@tailwolf-ui/ai-prompt-box)
[![license](https://img.shields.io/npm/l/@tailwolf-ui/ai-prompt-box.svg)](./LICENSE)

- **Live 3-Piece AI Chat Trio Playground:** [https://tailwolf.pages.dev/components/ai-prompt-box](https://tailwolf.pages.dev/components/ai-prompt-box)
- **Copy-Paste Registry JSON:** [https://tailwolf.pages.dev/r/ai-prompt-box.json](https://tailwolf.pages.dev/r/ai-prompt-box.json)
- **AI / Vibe-Coding Docs (`llms.txt`):** [https://tailwolf.pages.dev/llms/components/ai-prompt-box.txt](https://tailwolf.pages.dev/llms/components/ai-prompt-box.txt)
- **Short Alias Package:** `ai-prompt-box` (identical exports)
- **Works With:** React 18 & 19, Next.js (App Router & Pages Router), Vite, Remix / React Router, Astro, and Tailwind CSS v3 & v4.

---

## Why Install `@tailwolf-ui/ai-prompt-box`?

Building a production AI chat input looks simple until you hit iOS Safari auto-zoom bugs, broken Hindi/Japanese/Chinese IME `Enter` sends, leaking `URL.createObjectURL` screenshot previews, and clunky `/slash` menus—while heavy chat UI kits easily add **40–150+ KB** of Radix, Floating UI, Framer Motion, and icon dependencies.

- **`5.91 KB` min+gzip, `0` runtime dependencies** — zero Radix, zero Floating UI, zero Lucide, zero Framer Motion.
- **iOS Anti-Zoom + IME Composition Guard** — `16px` mobile sizing (`text-base sm:text-sm`) prevents iOS focus zoom; `isComposing` / `keyCode === 229` prevents accidental submits for Hindi, Japanese, Chinese, and Korean keyboards.
- **Send ↔ Stop Streaming State Machine** — `status="streaming"` morphs Send into Stop (`onStop`) while letting users keep drafting their next message.
- **Memory-Safe Attachments** — clipboard screenshot paste, drag-and-drop, and file picker with `maxFiles`/`maxFileSizeBytes`/`accept` validation and automatic `URL.revokeObjectURL` cleanup on remove, submit, or unmount.
- **WAI-ARIA `/slash` Command Menu** — live filtering + `↑`/`↓`/`Enter`/`Tab`/`Esc` keyboard navigation with zero popover libraries.
- **SSR-Safe `persistKey` Draft Autosave + 6 AI Themes** — saves drafts to `localStorage` inside `useEffect` only (zero Next.js hydration mismatch) and wipes cleanly on submit.

---

## Real-World Use Cases

- **AI Chat & Copilot Interfaces:** Drop-in composer for Vercel AI SDK (`useChat`), OpenAI, Anthropic, or Gemini apps.
- **Multimodal Vision & Document Chat:** Paste screenshots directly (`Ctrl/Cmd+V`) or drag-and-drop PDFs/images with instant thumbnail chips and size/type validation.
- **Power-User & Coding Agent Workflows:** Expose `/summarize`, `/code`, `/table`, or `/search` slash commands with keyboard navigation and custom `leadingActions` (model picker, web-search toggle).
- **International & Mobile-First AI Apps:** Reliable typing on iPhones and IME keyboards out of the box.

---

## How It Compares to Popular Alternatives

| Feature                               | `@tailwolf-ui/ai-prompt-box` | AI Elements (shadcn/ui)  |  `assistant-ui` Composer  |       `prompt-kit`       |   DIY `<textarea>`   |
| :------------------------------------ | :--------------------------: | :----------------------: | :-----------------------: | :----------------------: | :------------------: |
| **Bundle Size (min+gzip)**            |        **`5.91 KB`**         | Depends on shadcn + deps | Full runtime (~30–60+ KB) | Depends on shadcn + deps | ~1–2 KB (grows fast) |
| **Runtime Dependencies**              |           **`0`**            | Radix / Base UI + icons  |   Multiple runtime pkgs   |  shadcn / Radix + icons  |          0           |
| **Auto-Grow + iOS 16px Anti-Zoom**    |         **Built-in**         |          Varies          |         Built-in          |         Built-in         |        Manual        |
| **IME (`isComposing`) Guard**         |         **Built-in**         |       Often missed       |         Built-in          |          Varies          |     Often missed     |
| **Paste/Drop + `revokeObjectURL`**    |         **Built-in**         |     Partial / manual     |         Built-in          |         Partial          |    Manual & leaky    |
| **Keyboard `/slash` Menu (WAI-ARIA)** |    **Built-in (0 deps)**     |    Extra dep / custom    |          Custom           |          Custom          |        Manual        |
| **SSR-Safe `persistKey` Drafts**      |         **Built-in**         |            No            |            No             |            No            |        Manual        |
| **6 Matching AI Themes**              |    **Yes (Dark + Light)**    |     1 default style      |      1 default theme      |     1 default style      |        Manual        |

---

## Install

```bash
pnpm add @tailwolf-ui/ai-prompt-box
# or short alias:
pnpm add ai-prompt-box
```

### Tailwind CSS Setup

**Tailwind CSS v4** — add `@source` once in your global CSS:

```css
@import "tailwindcss";
@source "../node_modules/@tailwolf-ui/ai-prompt-box/dist";
```

**Tailwind CSS v3** — add the dist path to `content` in `tailwind.config.js`:

```js
content: [
	"./src/**/*.{ts,tsx}",
	"./node_modules/@tailwolf-ui/ai-prompt-box/dist/**/*.{js,cjs}",
];
```

---

## Complete 3-Piece AI Chat Trio (`17.45 KB` Total, `0` Deps)

Snap `@tailwolf-ui/ai-thought-box` (`3.80 KB`) + `@tailwolf-ui/smooth-stream-md` (`7.74 KB`) + `@tailwolf-ui/ai-prompt-box` (`5.91 KB`) together with one shared `theme` prop:

```tsx
"use client";

import { useState } from "react";
import { AiPromptBox, type AiPromptCommand } from "@tailwolf-ui/ai-prompt-box";
import { AiThoughtBox } from "@tailwolf-ui/ai-thought-box";
import { SmoothStreamMD, useSmartAutoScroll } from "@tailwolf-ui/smooth-stream-md";

const COMMANDS: readonly AiPromptCommand[] = [
  { id: "sum", name: "summarize", description: "Condense into bullets", badge: "Fast" },
  { id: "code", name: "code", description: "Generate TypeScript example" },
  { id: "table", name: "table", description: "Compare options in a GFM table" },
];

export function AiChatTrio() {
  const [status, setStatus] = useState<"idle" | "streaming">("idle");
  const [reasoning, setReasoning] = useState("");
  const [answer, setAnswer] = useState("");
  const theme = "claude";

  const { containerRef } = useSmartAutoScroll({
    trigger: answer,
    enabled: status === "streaming",
  });

  return (
    <div className="flex flex-col gap-3">
      <div ref={containerRef} className="max-h-[420px] overflow-y-auto space-y-3">
        {reasoning && (
          <AiThoughtBox "done"} "streaming" "thinking" : ? status="{status" theme="{theme}">
            {reasoning}
          </AiThoughtBox>
        )}
        {answer && (
          <SmoothStreamMD "streaming"} content="{answer}" isStreaming="{status" theme="{theme}"/>
        )}
      </div>

      <AiPromptBox commands="{COMMANDS}" footerHint="Enter to send · Shift+Enter for new line · Paste screenshots directly" onStop="{()"> setStatus("idle")}
        onSubmit={({ text, attachments }) => {
          setStatus("streaming");
          setReasoning(`Analyzing "${text}" with ${attachments.length} attachment(s)...`);
          setAnswer(`### Reply\nStreaming answer for **${text}**...`);
        }}
        persistKey="tailwolf-demo-draft"
        showCounter
        status={status}
        theme={theme}
      />
    </div>
  );
}
```

---

## Disclaimer & License

_TailWolf UI is an independent open-source project and is not affiliated with Tailwind Labs Inc., OpenAI, Anthropic, Google, DeepSeek, or Perplexity._

MIT © [Manoj](https://github.com/manojspro)
