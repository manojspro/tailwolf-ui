# HeroBackdrop — Lightweight, Zero-Bloat (<5 KB) Pure-CSS Aurora, Beams, Lamp & Stars Backgrounds for React + Tailwind

Drop in **Flowing Beams, Lamp Glow, Aurora, Shooting Stars, Mesh Gradients, Orbit Field & Film Grain** — pure GPU CSS, **`4.01 KB` min+gzip**, **`0` runtime dependencies**, **`0%` off-screen GPU burn**. Skip 60+ KB of Framer Motion & heavy `<canvas>` shaders.

Part of **[TailWolf UI](https://tailwolf.pages.dev)** — _"Lightweight, Zero-Bloat React + Tailwind UI Pack for the AI Era."_

[![npm version](https://img.shields.io/npm/v/@tailwolf-ui/hero-backdrop.svg)](https://www.npmjs.com/package/@tailwolf-ui/hero-backdrop)
[![bundle size](https://img.shields.io/bundlephobia/minzip/@tailwolf-ui/hero-backdrop)](https://bundlephobia.com/package/@tailwolf-ui/hero-backdrop)
[![license](https://img.shields.io/npm/l/@tailwolf-ui/hero-backdrop.svg)](./LICENSE)

- **Live Interactive 7-Layer Mixer Playground:** <https://tailwolf.pages.dev/components/hero-backdrop>
- **Copy-Paste Registry JSON:** <https://tailwolf.pages.dev/r/hero-backdrop.json>
- **Short npm Alias:** [`hero-backdrop`](https://www.npmjs.com/package/hero-backdrop) (`0.07 KB` thin re-export)
- **Works With:** React 18 & 19, Next.js (App Router & Pages Router), Vite, Remix / React Router, Astro, and Tailwind CSS v3 & v4.

---

## Install

```bash
# pnpm (recommended)
pnpm add @tailwolf-ui/hero-backdrop

# npm
npm install @tailwolf-ui/hero-backdrop

# yarn
yarn add @tailwolf-ui/hero-backdrop

# bun
bun add @tailwolf-ui/hero-backdrop
```

Prefer a shorter package name? Install the official thin alias (`0.07 KB`):

```bash
pnpm add hero-backdrop
```

### Tailwind CSS Setup (Required — 1 Line)

Because `@tailwolf-ui/hero-backdrop` ships **zero external `.css` files**, tell Tailwind to scan its static utility classes:

**Tailwind CSS v4 (`globals.css`):**

```css
@import "tailwindcss";
@source "../node_modules/@tailwolf-ui/hero-backdrop/dist";
```

**Tailwind CSS v3 (`tailwind.config.js`):**

```js
export default {
	content: [
		"./src/**/*.{ts,tsx}",
		"./node_modules/@tailwolf-ui/hero-backdrop/dist/**/*.{js,cjs}",
	],
};
```

---

## Why HeroBackdrop?

Most animated hero background libraries force an expensive trade-off:

1. Pulling in **45–90+ KB of Framer Motion, GSAP, or WebGL/`<canvas>` shaders** that slow down First Contentful Paint and keep your user's laptop fan spinning even after they scroll past the hero; **or**
2. Copy-pasting random `Math.random()` starfields that trigger **Next.js SSR hydration warnings**.

**`@tailwolf-ui/hero-backdrop` fixes all of it in `4.01 KB` min+gzip (`~1.2 KB` tree-shaken to 1 layer) with `0` dependencies:**

- **7 composable GPU-CSS layers:** Use any layer standalone (`<LampGlow />`) or stack 2–3 layers inside `<HeroBackdrop />`.
- **Automatic `0%` off-screen GPU pause (`pauseOffscreen`):** Built-in `IntersectionObserver` pauses all child CSS animations the instant the hero scrolls out of view.
- **Zero SSR hydration mismatches:** `<ShootingStars />` uses a deterministic Mulberry32 seeded PRNG (`seed={42}`) so server HTML and browser HTML match 100%.
- **12 curated color palettes:** `cyan`, `blue`, `turquoise`, `emerald`, `lime`, `violet`, `saffron`, `amber`, `yellow`, `red`, `rose`, and `mono` — crisp in both Dark and Light mode.
- **Zero external `.css` import:** Self-contained static keyframes with automatic `prefers-reduced-motion` safety.
- **Zero style or click conflicts:** Every decorative layer sets `aria-hidden="true"` and `pointer-events-none select-none`.

---

## Comparison vs. Popular Alternatives

| Feature                                                   | `@tailwolf-ui/hero-backdrop` | Aceternity / Magic UI Backgrounds | Framer Motion + Canvas Shaders |  DIY CSS Keyframes   |
| :-------------------------------------------------------- | :--------------------------: | :-------------------------------: | :----------------------------: | :------------------: |
| **Min + Gzip Size (All 7 Layers)**                        |        **`4.01 KB`**         |            ~45–75+ KB             |          ~60–120+ KB           | ~1–3 KB (per effect) |
| **Runtime Dependencies**                                  |           **`0`**            |   2–5+ (`motion`, `clsx`, etc.)   |              2–4+              |          0           |
| **External `.css` Import Required**                       |            **No**            |             Often yes             |               No               |         Yes          |
| **Auto-Pause Off-Screen (`0%` Idle GPU)**                 |         **Built-in**         |              Rarely               |             Manual             |        Manual        |
| **Deterministic SSR Starfield (Zero Hydration Warnings)** |  **Built-in (Seeded PRNG)**  |       Often `Math.random()`       |          Client-only           |        Manual        |
| **Composable Multi-Layer Stacking**                       |   **7 layers + 5 presets**   |      Single effect per file       |             Manual             |        Manual        |
| **`prefers-reduced-motion` + `aria-hidden` A11y**         |         **Built-in**         |              Partial              |             Manual             |     Easy to miss     |

---

## Quick Start

### 1. Quick Preset Stage (3 Lines)

Drop `<HeroBackdrop />` around your hero content with one of the 5 built-in presets:

```tsx
import { HeroBackdrop } from "@tailwolf-ui/hero-backdrop";

export function LandingHero() {
	return (
		<HeroBackdrop
			className="min-h-[480px] rounded-3xl bg-slate-950 px-6 py-24 text-white"
			palette="cyan"
			preset="lamp-stars"
		>
			<h1 className="text-4xl font-bold">Ship faster with zero bloat.</h1>
		</HeroBackdrop>
	);
}
```

### 2. Custom Multi-Layer Mixing (`backdrop` Prop)

Stack any combination of the 7 layers—all child layers automatically inherit `palette`, `intensity`, `speed`, and off-screen pausing from `<HeroBackdrop />`:

```tsx
import {
	AuroraBackdrop,
	HeroBackdrop,
	NoiseGrain,
	ShootingStars,
} from "@tailwolf-ui/hero-backdrop";

export function CustomHero() {
	return (
		<HeroBackdrop
			backdrop={
				<>
					<AuroraBackdrop />
					<ShootingStars meteorCount="{6}" seed="{42}" starCount="{40}" />
					<NoiseGrain opacity="{0.05}" />
				</>
			}
			className="min-h-[480px] bg-slate-950"
			intensity="vivid"
			palette="saffron"
			speed="normal"
		>
			<h1 className="text-4xl font-bold text-white">Mixed in 2 lines.</h1>
		</HeroBackdrop>
	);
}
```

### 3. Standalone Single Layer (Maximum Tree-Shaking ~1.2 KB)

Import just one layer inside any `relative overflow-hidden` container:

```tsx
import { LampGlow } from "@tailwolf-ui/hero-backdrop";

export function PricingCard() {
	return (
		<section className="relative overflow-hidden rounded-2xl bg-slate-950 p-8">
			<LampGlow intensity="medium" palette="emerald" position="top" />
			<div className="relative z-10 text-white">Pro Plan</div>
		</section>
	);
}
```

---

## 7 Composable Layers, 5 Presets & 12 Palettes

### All 7 Layers

| Component            | Visual Effect                                               | Key Props                                                |
| :------------------- | :---------------------------------------------------------- | :------------------------------------------------------- |
| `<FlowingBeams />`   | Angled architectural SVG light beams                        | `beamCount` (1–8), `palette`, `intensity`, `speed`       |
| `<LampGlow />`       | Overhead or bottom luminous cone spotlight                  | `position` (`"top" \| "bottom"`), `palette`, `intensity` |
| `<AuroraBackdrop />` | Soft drifting northern-lights ribbons with radial mask      | `palette`, `intensity`, `speed`                          |
| `<ShootingStars />`  | Deterministic seeded starfield + diagonal meteors           | `seed` (`42`), `starCount` (`36`), `meteorCount` (`5`)   |
| `<MeshGradient />`   | Drifting multi-orb GPU mesh gradient                        | `palette`, `intensity`, `speed`                          |
| `<OrbitField />`     | Concentric glowing orbital rings + nodes or custom badges   | `ringCount` (1–5), `items` (`ReactNode[]`)               |
| `<NoiseGrain />`     | Pure-SVG `feTurbulence` film grain (kills gradient banding) | `opacity` (`0.05`)                                       |

### 5 Quick Presets (`preset`)

- `"lamp-stars"` — `<LampGlow />` + `<ShootingStars />` + `<NoiseGrain />`
- `"aurora-grain"` — `<AuroraBackdrop />` + `<NoiseGrain />`
- `"beams-mesh"` — `<MeshGradient />` + `<FlowingBeams />` + `<NoiseGrain />`
- `"orbit-glow"` — `<LampGlow />` + `<OrbitField />` + `<NoiseGrain />`
- `"cyber-grid"` — `<MeshGradient />` + `<FlowingBeams />` + `<ShootingStars />`

### 12 Built-In Color Palettes (`palette`)

`cyan` _(default)_ · `blue` · `turquoise` · `emerald` · `lime` · `violet` · `saffron` · `amber` · `yellow` · `red` · `rose` · `mono`

### Intensity & Speed Controls

- `intensity`: `"subtle"` (`0.45`) · `"medium"` (`0.75`, default) · `"vivid"` (`1.0`)
- `speed`: `"slow"` (`1.6x`) · `"normal"` (`1.0x`, default) · `"fast"` (`0.55x`)

---

## Important Things to Know (Production Notes)

1. **Automatic Off-Screen Battery Saver (`pauseOffscreen={true}`):** `<HeroBackdrop />` attaches a tiny `IntersectionObserver` and flips `data-tw-paused="true"` whenever the hero leaves the viewport, setting `animation-play-state: paused` on all child layers automatically. Pass `pauseOffscreen={false}` to disable or `paused={true}` to pause manually.
2. **Container Positioning for Standalone Layers:** `<HeroBackdrop />` sets `relative isolate overflow-hidden` automatically. If you render a layer standalone (`<AuroraBackdrop />`), make sure its parent has `relative overflow-hidden` and your foreground content has `relative z-10`.
3. **Zero SSR Hydration Warnings:** `<ShootingStars />` never calls `Math.random()`. Change `seed` (e.g. `seed={108}`) to generate a different—yet still 100% deterministic—starfield.
4. **Reduced Motion (`prefers-reduced-motion`):** Automatically disables all keyframe motion for motion-sensitive visitors while preserving the crisp static glow and gradients.
5. **Next.js App Router Ready:** `"use client";` is preserved on line 1 of both ESM and CJS builds, and every export is SSR-safe (`renderToString` tested).

---

## `<HeroBackdrop />` Props Reference

| Prop               | Type                                                                             | Default        | Description                                               |
| :----------------- | :------------------------------------------------------------------------------- | :------------- | :-------------------------------------------------------- |
| `preset`           | `"lamp-stars" \| "aurora-grain" \| "beams-mesh" \| "orbit-glow" \| "cyber-grid"` | `"lamp-stars"` | Quick multi-layer stack (ignored if `backdrop` is passed) |
| `backdrop`         | `ReactNode`                                                                      | —              | Custom composed background layers                         |
| `palette`          | 12 built-in palette names                                                        | `"cyan"`       | Shared palette inherited by child layers                  |
| `intensity`        | `"subtle" \| "medium" \| "vivid"`                                                | `"medium"`     | Shared opacity/glow intensity                             |
| `speed`            | `"slow" \| "normal" \| "fast"`                                                   | `"normal"`     | Shared animation speed multiplier                         |
| `pauseOffscreen`   | `boolean`                                                                        | `true`         | Auto-pauses animations when scrolled out of view          |
| `paused`           | `boolean`                                                                        | `false`        | Manual pause override                                     |
| `contentClassName` | `string`                                                                         | —              | Class names for the `relative z-10` foreground wrapper    |

_All standard `<div>` HTML attributes and `ref` forwarding (`React.forwardRef`) are supported._

---

## License

MIT © [Manoj (`manojspro`)](https://github.com/manojspro) — Built as part of **[TailWolf UI](https://tailwolf.pages.dev)**.
