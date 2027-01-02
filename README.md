# TailWolf — Lightweight, Zero-Bloat React + Tailwind UI Pack for the AI Era

**The components you always wished existed—without the bloat you hate.**

TailWolf UI is not just another monolithic component library—it is a curated, battle-tested, modular **React + Tailwind ecosystem built for AI-powered apps**, modern SaaS dashboards, and vibe-coding workflows.

From rock-solid accessible UI primitives to crisp, high-impact modern animations, every component ships as its own tiny, standalone package (**`< 10 KB` min+gzip, `0` heavy runtime dependencies**). Instead of forcing you to install 50 unused components, Framer Motion, or bloated icon packs, **add only what you use** and leave the rest behind.

Drop TailWolf in standalone—or **pair it effortlessly alongside** Radix UI, shadcn/ui, Headless UI, Magic UI, or Aceternity UI with **zero style conflicts and zero dependency hell**.

- **Hub & Live Playgrounds:** [https://tailwolf.pages.dev](https://tailwolf.pages.dev)
- **Flagship Component #1:** [https://tailwolf.pages.dev/components/ai-thought-box](https://tailwolf.pages.dev/components/ai-thought-box)
- **AI & LLM Index (`llms.txt`):** [https://tailwolf.pages.dev/llms.txt](https://tailwolf.pages.dev/llms.txt)
- **npm Organization:** [`@tailwolf-ui`](https://www.npmjs.com/org/tailwolf-ui)
- **Created by:** [Manoj (`manojspro`)](https://github.com/manojspro) · [MPrifact](https://mprifact.com) ([More Packages](https://mprifact-hub.pages.dev))

---

## Core Design Principles

1. **1 Component = 1 Tiny Package:** Install only what you actually use. No unused components sitting in `node_modules`, and `"sideEffects": false` enables bundler tree-shaking.
2. **GPU-Budgeted Pure CSS Motion:** Uses CSS Grid (`0fr -> 1fr`) transitions, CSS variables, and `prefers-reduced-motion` instead of bundling heavy JS animation engines.
3. **Universal Compatibility:** Works across **React 18 & 19**, **Next.js (App Router & Pages Router)**, **Vite**, **Remix / React Router**, **Astro**, and **Tailwind CSS v3 & v4**—with `"use client";` preserved on line 1 and SSR hydration safety verified via `renderToString`.
4. **3 Ways to Consume Every Component:**
   - **npm / pnpm Package:** Versioned updates (`pnpm add @tailwolf-ui/ai-thought-box`).
   - **1-File Copy-Paste / Registry JSON:** Own the source directly via `/r/<component>.json` with zero extra dependencies.
   - **1-Click Vibe Prompt:** Token-lean prompt snippets crafted for Cursor, Claude Code, Lovable, Bolt, v0, and Antigravity.

---

## Published Packages in the Pack

| Package                                                        | Version            | Min + Gzip    | Runtime Deps                  | Purpose                                                                                                                                                                                                                               |
| :------------------------------------------------------------- | :----------------- | :------------ | :---------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [`@tailwolf-ui/ai-thought-box`](./packages/ai-thought-box)     | `1.0.0`            | **`3.80 KB`** | `0`                           | Collapsible AI thinking/reasoning trace & agent tool-call box with 6 AI-inspired themes and live stopwatch                                                                                                                            |
| [`ai-thought-box`](./packages/ai-thought-box-alias)            | `1.0.0`            | **`0.11 KB`** | `@tailwolf-ui/ai-thought-box` | Short-name npm alias re-exporting `@tailwolf-ui/ai-thought-box` with zero duplicated code                                                                                                                                             |
| [`@tailwolf-ui/smooth-stream-md`](./packages/smooth-stream-md) | `smooth-stream-md` | `7.74 KB`     | `0`                           | Flicker-free, XSS-safe AI streaming Markdown renderer with 6 matching AI themes, code copy button, and `useSmartAutoScroll`                                                                                                           |
| [`@tailwolf-ui/ai-prompt-box`](./packages/ai-prompt-box)       | `ai-prompt-box`    | `5.91 KB`     | `0`                           | Auto-growing, iOS/IME-safe AI chat prompt bar with screenshot paste chips, `/slash` commands, Send-to-Stop controls & 6 matching AI themes. [Playground](https://tailwolf.pages.dev/components/ai-prompt-box)                         |
| [`@tailwolf-ui/morph-button`](./packages/c)                    | `morph-button`     | `3.17 KB`     | `0`                           | Lightweight, Zero-Bloat (<3.5 KB) Pure-CSS Animated State & Smart Button for React + Tailwind [Playground](https://tailwolf.pages.dev/components/morph-button)                                                                        |
| [`@tailwolf-ui/hero-backdrop`](./packages/hero-backdrop)       | `hero-backdrop`    | `4.01 KB`     | `0`                           | 7 composable pure-CSS GPU hero background layers (Beams, Lamp, Aurora, Shooting Stars, Mesh, Orbit, Grain), 12 palettes & 0% off-screen pause. [Playground](https://tailwolf.pages.dev/components/hero-backdrop)                      |
| [`@tailwolf-ui/aura-card`](./packages/aura-card)               | `aura-card`        | `3.63 KB`     | `0`                           | Pure-CSS Spotlight, standalone BorderBeam, 3D Tilt + Glare, Holographic Foil, Glassmorphism & accessible 3D FlipCard (12 palettes, 0 mouse-move re-renders). [Playground](https://tailwolf.pages.dev/components/aura-card)            |
| [`@tailwolf-ui/aura-text`](./packages/aura-text)               | `aura-text`        | `4.41 KB`     | `0`                           | 7 SEO-safe pure-CSS text & counter components: BlurReveal, WordFlip, TextScramble, TypeCycle, ShimmerText, NumberReel ($/₹) & urgent-alarm CountdownReel (12 palettes). [Playground](https://tailwolf.pages.dev/components/aura-text) |
| [`@tailwolf-ui/flex-table`](./packages/flex-table)             | `1.0.0`            | **`8.26 KB`** | `0`                           | Container-query responsive data table auto-morphing into mobile cards: sort, Mobile Sort Bar, filter pills, bulk select, expand, pagination, shadows & formula-safe CSV export (6 variants × 12 palettes)                             |
| [`table-to-cards`](./packages/flex-table-alias)                | `1.0.0`            | **`0.07 KB`** | `@tailwolf-ui/flex-table`     | Short-name npm alias re-exporting `@tailwolf-ui/flex-table` with zero duplicated code                                                                                                                                                 |

| [`@tailwolf-ui/aura-mascot`](./packages/aura-mascot) | `1.0.0` | **`4.74 KB`** | `0` | 7 pure-SVG animated mascots (`wolf`, `tiger`, `owl`, `bot`, `cat`, `ghost`, `orb`), 9 moods, `rAF` eye-tracking, password-peek & speech bubbles (alias: `aura-mascot`) |

| [`@tailwolf-ui/day-time-picker`](./packages/day-time-picker) | `1.0.0` | **`8.32 KB`** | `0` | Zero-dependency Single Date, Dual-Month DateRange & 12h/24h Time Picker with SaaS presets, Indian FY helper, booking constraints, keyboard grid & native `Intl` (6 variants × 12 palettes × 5 shadows) |

| [`day-time-picker`](./packages/day-time-picker-alias) | `1.0.0` | **`0.07 KB`** | `@tailwolf-ui/day-time-picker` | Short-name npm alias re-exporting `@tailwolf-ui/day-time-picker` with zero duplicated code |

---

## The 5 TailWolf Packs (Roadmap)

All core primitives are **Free & MIT-licensed forever**:

- **Pack 1 — AI, LLM & Streaming UX:** `AiThoughtBox` _(Live)_, `SmoothStreamMD`, `PromptComposer`, `SourceCitations`, `StreamRecoveryBar`, `VoiceWaveInput`, `AiDataCard`
- **Pack 2 — GPU-Budgeted Motion & Polish:** `MorphButton`, `BorderBeamCard`, `SpotlightBento`, `RevealOnScroll`, `SmoothAccordion`, `MetricTicker`, `LayoutSkeleton`
- **Pack 3 — Accessible Primitives:** `WolfCommand`, `SmartDialogSheet`, `DragKanban`, `SplitPanes`, `TagCombobox`, `SmartPopover`, `DateRangeGrid`, `ToastStack`
- **Pack 4 — Real-World Data & Forms:** `MorphTable`, `WizardStepper`, `SmartFormField`, `AvatarPresence`
- **Pack 5 — India-First & Developer Workflow:** `RupeeUI`, `ThemeTokenStudio`, `HeadlessHooks`, `LlmsReadyDocs`

---

## Workspace Commands (Contributors)

```bash
pnpm install
pnpm check:all
```
