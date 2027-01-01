# AuraText — Lightweight Yet Magnificent (<4.5 KB) Pure-CSS SEO-Safe Animated Headlines, AI Shimmer, Odometer Numbers & Alarm Countdown for React + Tailwind

Drop **Blur-to-Focus, Word Flip, Text Scramble, Typewriter, AI Shimmer, Zero-Jitter Odometer Counters & Urgent Alarm Countdown Timers** into your React + Tailwind app — **100% SEO-safe**, **`4.41 KB` min+gzip**, **`0` dependencies**. Skip 40+ KB of Framer Motion & NumberFlow.

Part of **[TailWolf UI](https://tailwolf.pages.dev)** — _"Lightweight, Zero-Bloat React + Tailwind UI Pack for the AI Era."_

[![npm version](https://img.shields.io/npm/v/@tailwolf-ui/aura-text.svg)](https://www.npmjs.com/package/@tailwolf-ui/aura-text)
[![bundle size](https://img.shields.io/bundlephobia/minzip/@tailwolf-ui/aura-text)](https://bundlephobia.com/package/@tailwolf-ui/aura-text)
[![license](https://img.shields.io/npm/l/@tailwolf-ui/aura-text.svg)](./LICENSE)

- **Live Interactive AuraText Studio & Alarm Countdown Lab:** <https://tailwolf.pages.dev/components/aura-text>
- **Copy-Paste Registry JSON:** <https://tailwolf.pages.dev/r/aura-text.json>
- **Short npm Alias:** [`aura-text`](https://www.npmjs.com/package/aura-text) (`0.07 KB` thin re-export)
- **Works With:** React 18 & 19, Next.js (App Router & Pages Router), Vite, Remix / React Router, Astro, and Tailwind CSS v3 & v4.

---

## Install

```bash
pnpm add @tailwolf-ui/aura-text
```

Prefer a shorter package name? Install the official thin alias (`0.07 KB`):

```bash
pnpm add aura-text
```

### Tailwind CSS Setup (Required — 1 Line)

Because `@tailwolf-ui/aura-text` ships **zero external `.css` files**, tell Tailwind to scan its static utility classes:

**Tailwind CSS v4 (`globals.css`):**

```css
@import "tailwindcss";
@source "../node_modules/@tailwolf-ui/aura-text/dist";
```

**Tailwind CSS v3 (`tailwind.config.js`):**

```js
export default {
	content: [
		"./src/**/*.{ts,tsx}",
		"./node_modules/@tailwolf-ui/aura-text/dist/**/*.{js,cjs}",
	],
};
```

---

## Comparison vs. Popular Alternatives

| Feature                                                              | `@tailwolf-ui/aura-text` | Framer Motion + NumberFlow + `react-countdown` | DIY CSS + JS Timers  |
| :------------------------------------------------------------------- | :----------------------: | :--------------------------------------------: | :------------------: |
| **Min + Gzip Size (All 7 Components)**                               |      **`4.41 KB`**       |                   ~45–75+ KB                   | ~2–4 KB (per effect) |
| **Runtime Dependencies**                                             |         **`0`**          |                      3–6+                      |          0           |
| **100% SEO & Screen-Reader Safe (`sr-only` + `aria-hidden`)**        |       **Built-in**       |             Often splits DOM text              |        Manual        |
| **Zero-Jitter `Intl.NumberFormat` (`$`, `€`, `₹` Lakhs/Crores)**     |       **Built-in**       |              Partial / Extra lib               |        Manual        |
| **Urgent Red Alarm Countdown (`data-tw-urgent` + `onUrgent`)**       |       **Built-in**       |                      DIY                       |        Manual        |
| **Auto-Pause Off-Screen (`0%` Idle CPU/GPU)**                        |       **Built-in**       |                     Manual                     |        Manual        |
| **Next.js SSR Hydration Safe (Zero `Math.random()` / `Date.now()`)** |       **Verified**       |                 Easy to break                  |    Easy to break     |

---

## Quick Start (All 7 Components)

### 1. `<BlurReveal />` & `<WordFlip />` (Hero Headlines)

```tsx
import { BlurReveal, WordFlip } from "@tailwolf-ui/aura-text";

export function HeroHeading() {
  return (
    <div className="space-y-3">
      <BlurReveal as="h1" className="text-4xl font-bold text-white" text="Ship Zero-Bloat UI"/>
      <p className="text-xl text-slate-300">
        Build{" "}
        <WordFlip "leaner", "smarter"]} faster"," palette="cyan" words="{["/>{" "}
        with TailWolf UI.
      </p>
    </div>
  );
}
```

### 2. `<CountdownReel />` (30s Urgent Red Alarm Countdown)

```tsx
import { CountdownReel } from "@tailwolf-ui/aura-text";

export function OtpAlarmTimer() {
	return (
		<CountdownReel
			className="text-3xl font-bold"
			completedContent={<span className="text-rose-500">Time&apos;s up!</span>}
			durationSeconds={35}
			onComplete={() => console.log("Done!")}
			onUrgent={() => console.log("Entered urgent red zone!")}
			palette="cyan"
			urgentThresholdSeconds={30}
		/>
	);
}
```

### 3. `<NumberReel />` (Zero-Jitter `$USD` & `₹INR` Lakhs/Crores Odometer)

```tsx
import { NumberReel } from "@tailwolf-ui/aura-text";

export function PricingMetrics({ annual }: { annual: boolean }) {
  return (
    <div className="flex gap-6 text-3xl font-bold text-white">
      <NumberReel "USD", "currency", 0 1299} 999 : ? currency: formatOptions="{{" locale="en-US" maximumFractionDigits: style: value="{annual" }}/>
      <NumberReel 0 125000} 99999 : ? formatOptions="{{" locale="en-IN" maximumFractionDigits: prefix="₹" value="{annual" }}/>
    </div>
  );
}
```

### 4. `<ShimmerText />`, `<TextScramble />` & `<TypeCycle />`

```tsx
import { ShimmerText, TextScramble, TypeCycle } from "@tailwolf-ui/aura-text";

export function AiBadges() {
  return (
    <div className="space-y-2">
      <ShimmerText palette="violet" speed="normal">
        Analyzing codebase...
      </ShimmerText>
      <TextScramble className="font-mono text-cyan-400" text="TAILWOLF_V1" trigger="hover"/>
      <TypeCycle "0 "Tailwind 19", Dependencies"]} React" palette="emerald" phrases="{[" v4",/>
    </div>
  );
}
```

---

## 12 Matching Color Palettes (`palette`)

100% palette parity with `@tailwolf-ui/hero-backdrop` and `@tailwolf-ui/aura-card`:
`cyan` _(default)_ · `blue` · `turquoise` · `emerald` · `lime` · `violet` · `saffron` · `amber` · `yellow` · `red` · `rose` · `mono`

---

## License

MIT © [Manoj (`manojspro`)](https://github.com/manojspro) — Built as part of **[TailWolf UI](https://tailwolf.pages.dev)**.
