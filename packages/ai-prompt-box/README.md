# AiPromptBox — The Snappiest Zero-Bloat AI Chat Input with 6 AI Themes including Claude, ChatGPT & Gemini

Auto-growing input, screenshot paste chips, `/slash` commands, and Send-to-Stop controls — in 6 swappable AI themes with **0 dependencies** (`5.91 KB` min+gzip).

Part of **[TailWolf UI](https://tailwolf.pages.dev)** — Lightweight, Zero-Bloat React + Tailwind UI Pack for the AI Era.

[![npm version](https://img.shields.io/npm/v/@tailwolf-ui/ai-prompt-box.svg)](https://www.npmjs.com/package/@tailwolf-ui/ai-prompt-box)
[![bundle size](https://img.shields.io/bundlephobia/minzip/@tailwolf-ui/ai-prompt-box)](https://bundlephobia.com/package/@tailwolf-ui/ai-prompt-box)
[![license](https://img.shields.io/npm/l/@tailwolf-ui/ai-prompt-box.svg)](./LICENSE)

- **Live Playground & 3-Piece AI Chat Trio Demo:** https://tailwolf.pages.dev/components/ai-prompt-box
- **Short Alias Package:** `ai-prompt-box` (identical exports)
- **Works With:** React 18 & 19, Next.js (App Router & Pages Router), Vite, Remix / React Router, Astro, and Tailwind CSS v3 & v4.

---

## Why `AiPromptBox`?

Building a real AI chat input from scratch looks easy until you hit iOS Safari auto-zoom bugs, broken Hindi/Japanese/Chinese IME `Enter` sends, leaking `URL.createObjectURL` screenshot previews, and clunky `/slash` menus—while heavy chat UI kits easily add **40–150+ KB** of Radix, Floating UI, Framer Motion, and icon dependencies.

`@tailwolf-ui/ai-prompt-box` solves all of it in **`5.91 KB` min+gzip** with **`0` runtime dependencies**:

| Feature                                             | `@tailwolf-ui/ai-prompt-box` | Heavy AI Chat Kits |   DIY `<textarea>`   |
| :-------------------------------------------------- | :--------------------------: | :----------------: | :------------------: |
| **Bundle Size (min+gzip)**                          |        **`5.91 KB`**         |     40–150+ KB     | ~1–2 KB (grows fast) |
| **Runtime Dependencies**                            |           **`0`**            |       5–15+        |          0           |
| **Auto-Grow + iOS 16px Anti-Zoom**                  |           Built-in           |       Varies       |        Manual        |
| **IME Composition (`isComposing`) Guard**           |           Built-in           |    Often missed    |     Often missed     |
| **Send ↔ Stop Streaming State Machine**             |           Built-in           |      Built-in      |        Manual        |
| **Screenshot Paste, Drag-Drop & `revokeObjectURL`** |           Built-in           |  Partial / Heavy   |    Manual & leaky    |
| **Keyboard `/slash` Command Menu (WAI-ARIA)**       |           Built-in           |     Extra dep      |        Manual        |
| **6 Matching AI Themes (Dark + Light)**             |           Built-in           |      1 theme       |        Manual        |
| **SSR-Safe `persistKey` Draft Autosave**            |           Built-in           |        Rare        |        Manual        |

---

## Install

```bash
pnpm add @tailwolf-ui/ai-prompt-box
# or short alias:
pnpm add ai-prompt-box
```

### Tailwind CSS Setup

**Tailwind CSS v4** — add `@source` once in your global CSS so Tailwind scans the package classes:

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

Snap `@tailwolf-ui/ai-thought-box` (`3.80 KB`) + `@tailwolf-ui/smooth-stream-md` (`7.74 KB`) + `@tailwolf-ui/ai-prompt-box` (`5.91 KB`) together with one shared theme prop:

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

## Tree-Shakeable Single Theme Import

Import a single theme preset via `themePreset` so your bundler drops unused themes:

```tsx
import { AiPromptBox, geminiPromptTheme } from "@tailwolf-ui/ai-prompt-box";

<AiPromptBox onSubmit="{handleSend}" themePreset="{geminiPromptTheme}" />;
```

---

## Props API (`<AiPromptBox />`)

| Prop                                             | Type                                                                           | Default             | Description                                                             |
| :----------------------------------------------- | :----------------------------------------------------------------------------- | :------------------ | :---------------------------------------------------------------------- |
| `value` / `defaultValue`                         | `string`                                                                       | `""`                | Controlled or uncontrolled textarea value.                              |
| `onValueChange`                                  | `(value: string) => void`                                                      | —                   | Fires whenever input text changes.                                      |
| `onSubmit`                                       | `(payload: { text, attachments }) => void`                                     | —                   | Fires on Enter or Send click when text or attachments are present.      |
| `onStop`                                         | `() => void`                                                                   | —                   | Fires when clicking the Stop button during `status="streaming"`.        |
| `status`                                         | `"idle" \| "streaming" \| "submitting" \| "disabled" \| "error"`               | `"idle"`            | Controls Send ↔ Stop morphing, disabled state, and error ring.          |
| `theme`                                          | `"minimal" \| "deepseek" \| "chatgpt" \| "claude" \| "gemini" \| "perplexity"` | `"minimal"`         | Built-in AI-inspired theme matching Members #1 & #2.                    |
| `themePreset`                                    | `AiPromptThemeConfig`                                                          | —                   | Single imported or custom theme object (best tree-shaking).             |
| `submitOnEnter`                                  | `boolean`                                                                      | `true`              | `Enter` submits, `Shift+Enter` inserts newline (IME-safe).              |
| `maxRows` / `maxHeightPx`                        | `number`                                                                       | `8` / `200`         | Auto-grow ceiling before switching to smooth vertical scroll.           |
| `maxLength` / `showCounter`                      | `number` / `boolean`                                                           | `—` / `false`       | Optional max length and subtle live char/approx-token counter.          |
| `enableAttachments`                              | `boolean`                                                                      | `true`              | Enables clipboard paste, drag-and-drop, and file picker chips.          |
| `accept` / `maxFiles` / `maxFileSizeBytes`       | `string` / `number`                                                            | `—` / `5` / `10 MB` | File validation rules with automatic `URL.revokeObjectURL` cleanup.     |
| `onAttachmentError`                              | `(error: AiPromptAttachmentError) => void`                                     | —                   | Callback for `max-files`, `max-size`, or `invalid-type` errors.         |
| `commands` / `onCommandSelect`                   | `readonly AiPromptCommand[]`                                                   | —                   | Keyboard-navigable `/slash` command menu (`↑`/`↓`/`Enter`/`Tab`/`Esc`). |
| `persistKey`                                     | `string`                                                                       | —                   | SSR-safe `localStorage` draft autosave (cleared on submit).             |
| `leadingActions` / `footerHint`                  | `ReactNode`                                                                    | —                   | Custom toolbar controls (model picker, toggles) and footer hint.        |
| `errorMessage`                                   | `string`                                                                       | —                   | Inline accessible `role="alert"` error message below the composer.      |
| `className` / `classNames`                       | `string` / `AiPromptClassNames`                                                | —                   | Root and granular slot-level Tailwind overrides.                        |
| `placeholder` / `ariaLabel` / `id` / `autoFocus` | `string` / `boolean`                                                           | `"Ask anything..."` | Standard accessibility and focus controls (`forwardRef` supported).     |

---

## Disclaimer & License

*TailWolf UI is an independent open-source project and is not affiliated with Tailwind
