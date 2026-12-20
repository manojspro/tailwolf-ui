# AuraCard — Add Marvelous Aura to Your Cards: Lightweight (<5 KB) Pure-CSS Spotlight, 3D Tilt, Border Beam & Foil Cards for React + Tailwind

Drop in **Spotlight Hover, Border Beam, 3D Tilt + Glare, Holographic Foil, Frosted Glassmorphism & Accessible 3D Flip** — pure GPU CSS, **`3.63 KB` min+gzip**, **`0` runtime dependencies**, **`0` React re-renders on mouse move**, and **`0%` off-screen GPU burn**. Skip 50+ KB of Framer Motion & heavy tilt libraries.

Part of **[TailWolf UI](https://tailwolf.pages.dev)** — _"Lightweight, Zero-Bloat React + Tailwind UI Pack for the AI Era."_

[![npm version](https://img.shields.io/npm/v/@tailwolf-ui/aura-card.svg)](https://www.npmjs.com/package/@tailwolf-ui/aura-card)
[![bundle size](https://img.shields.io/bundlephobia/minzip/@tailwolf-ui/aura-card)](https://bundlephobia.com/package/@tailwolf-ui/aura-card)
[![license](https://img.shields.io/npm/l/@tailwolf-ui/aura-card.svg)](./LICENSE)

- **Live Interactive AuraCard Studio:** <https://tailwolf.pages.dev/components/aura-card>
- **Copy-Paste Registry JSON:** <https://tailwolf.pages.dev/r/aura-card.json>
- **Short npm Alias:** [`aura-card`](https://www.npmjs.com/package/aura-card) (`0.07 KB` thin re-export)
- **Works With:** React 18 & 19, Next.js (App Router & Pages Router), Vite, Remix / React Router, Astro, and Tailwind CSS v3 & v4.

---

## Install

```bash
# pnpm (recommended)
pnpm add @tailwolf-ui/aura-card

# npm
npm install @tailwolf-ui/aura-card

# yarn
yarn add @tailwolf-ui/aura-card

# bun
bun add @tailwolf-ui/aura-card
```

Prefer a shorter package name? Install the official thin alias (`0.07 KB`):

```bash
pnpm add aura-card
```

### Tailwind CSS Setup (Required — 1 Line)

Because `@tailwolf-ui/aura-card` ships **zero external `.css` files**, tell Tailwind to scan its static utility classes:

**Tailwind CSS v4 (`globals.css`):**

```css
@import "tailwindcss";
@source "../node_modules/@tailwolf-ui/aura-card/dist";
```

**Tailwind CSS v3 (`tailwind.config.js`):**

```js
export default {
	content: [
		"./src/**/*.{ts,tsx}",
		"./node_modules/@tailwolf-ui/aura-card/dist/**/*.{js,cjs}",
	],
};
```

---

## Why AuraCard?

Most interactive card libraries force you to install **50–90+ KB of Framer Motion + `vanilla-tilt`**, trigger **60 React re-renders per second** while your cursor moves, and keep animated border beams burning GPU cycles even when scrolled off-screen.

**`@tailwolf-ui/aura-card` solves all of it in `3.63 KB` min+gzip with `0` dependencies:**

- **Zero React re-renders on mouse move:** `usePointerAura` uses a `ref` + `requestAnimationFrame` throttle to write `--tw-x`, `--tw-y`, `--tw-rx`, `--tw-ry`, and `--tw-active` directly to the DOM node (ignoring touch pointers so mobile scrolling never wobbles).
- **Standalone `<BorderBeam />` included:** Drop `<BorderBeam palette="cyan" />` inside **any** existing `relative overflow-hidden rounded-*` card — even a plain `<div>` or shadcn/ui card.
- **Automatic `0%` off-screen GPU pause (`pauseOffscreen`):** Built-in `IntersectionObserver` pauses `borderBeam` and `glowPulse` animations the instant a card scrolls out of view.
- **Accessible 3D `<FlipCard />` included:** Native `<button type="button">` support for click, hover, and `Enter`/`Space` keyboard toggling + automatic `aria-hidden` face swapping.
- **12 matching color palettes:** 100% palette parity with `@tailwolf-ui/hero-backdrop` (`cyan`, `blue`, `turquoise`, `emerald`, `lime`, `violet`, `saffron`, `amber`, `yellow`, `red`, `rose`, `mono`).

---

## Comparison vs. Popular Alternatives

| Feature                                                      |   `@tailwolf-ui/aura-card`   | Aceternity / Magic UI Cards | `react-parallax-tilt` + Framer Motion |    DIY CSS Cards     |
| :----------------------------------------------------------- | :--------------------------: | :-------------------------: | :-----------------------------------: | :------------------: |
| **Min + Gzip Size (`AuraCard` + `BorderBeam` + `FlipCard`)** |        **`3.63 KB`**         |         ~45–75+ KB          |              ~50–90+ KB               | ~1–3 KB (per effect) |
| **Runtime Dependencies**                                     |           **`0`**            |   2–5+ (`motion`, `clsx`)   |                 2–4+                  |          0           |
| **React Re-Renders on Mouse Move**                           | **`0` (DOM CSS vars + rAF)** |  Often 60/sec (`useState`)  |             Often 60/sec              |        Manual        |
| **Auto-Pause Off-Screen (`0%` Idle GPU)**                    |         **Built-in**         |           Rarely            |                Manual                 |        Manual        |
| **Standalone `<BorderBeam />` for Any Card**                 |         **Built-in**         |     Separate copy-paste     |                  No                   |        Manual        |
| **Accessible 3D `<FlipCard />` (Keyboard + `aria-hidden`)**  |         **Built-in**         |     Separate copy-paste     |                  No                   |        Manual        |
| **External `.css` Import Required**                          |            **No**            |          Often yes          |                  No                   |         Yes          |

---

## Quick Start

### 1. `<AuraCard />` — Quick Preset or Mix Any of the 6 Effects

```tsx
import { AuraCard } from "@tailwolf-ui/aura-card";

export function ProPricingCard() {
	return (
		<AuraCard className="p-6" palette="cyan" preset="glass-beam">
			<h3 className="text-lg font-semibold text-white">Pro Plan</h3>
			<p className="mt-2 text-sm text-slate-300">
				Spotlight, Border Beam, 3D Tilt, Foil & Glass in 3.63 KB.
			</p>
		</AuraCard>
	);
}
```

### 2. Standalone `<BorderBeam />` Inside ANY Existing Card

```tsx
import { BorderBeam } from "@tailwolf-ui/aura-card";

export function AnyExistingCard() {
	return (
		<div className="relative overflow-hidden rounded-2xl border border-white/10 bg-slate-950 p-6">
			<BorderBeam borderWidth="{1.5}" palette="saffron" speed="normal" />
			<div className="relative z-10 text-white">Works on any card!</div>
		</div>
	);
}
```

### 3. Accessible 3D `<FlipCard />`

```tsx
import { FlipCard } from "@tailwolf-ui/aura-card";

export function ProPassCard() {
	return (
		<FlipCard
			back={<div className="text-white">API Key & Specs</div>}
			borderBeam
			className="h-56 w-80"
			front={
				<div className="text-white">TailWolf Pro Pass (Click to Flip)</div>
			}
			glass
			palette="violet"
		/>
	);
}
```

### 4. Pairing `<AuraCard />` Over `@tailwolf-ui/hero-backdrop` (12-Palette Parity)

```tsx
import { AuraCard } from "@tailwolf-ui/aura-card";
import { HeroBackdrop } from "@tailwolf-ui/hero-backdrop";

export function GlassHeroSection() {
	return (
		<HeroBackdrop
			className="rounded-3xl bg-slate-950 p-10"
			palette="emerald"
			preset="lamp-stars"
		>
			<AuraCard
				className="mx-auto max-w-md p-6"
				palette="emerald"
				preset="glass-beam"
			>
				<h2 className="text-xl font-bold text-white">100% Matching Palette</h2>
			</AuraCard>
		</HeroBackdrop>
	);
}
```

---

## 6 Presets, 6 Effects & 12 Palettes

### 6 Quick Presets (`preset`)

- `"spotlight"` _(default)_ — Cursor-tracking radial spotlight
- `"beam"` — Traveling `<BorderBeam />` + Spotlight
- `"tilt-foil"` — 3D Perspective Tilt + Glossy Glare + Holographic Foil
- `"glass-beam"` — Frosted Glassmorphism + Traveling `<BorderBeam />`
- `"neon-aura"` — Spotlight + Ambient Neon Glow Pulse
- `"bento"` — Crisp hairline surface + Spotlight + subtle hover lift

_(Pass any individual flag like `foil={true}`, `tilt={true}`, `glass={true}`, or `spotlight={false}` to override any preset!)_

### 12 Built-In Color Palettes (`palette`)

`cyan` _(default)_ · `blue` · `turquoise` · `emerald` · `lime` · `violet` · `saffron` · `amber` · `yellow` · `red` · `rose` · `mono`

---

## License

MIT © [Manoj (`manojspro`)](https://github.com/manojspro) — Built as part of **[TailWolf UI](https://tailwolf.pages.dev)**.
