# AuraMascot — Drop-In Lightweight (<6 KB) Interactive Pure-SVG Animated Characters with Cursor Eye-Tracking, 9 Moods & Password-Peek for React + Tailwind

Add Duolingo-style interactive mascots to your React + Tailwind app: **7 original SVG characters** (`wolf`, `tiger`, `owl`, `bot`, `cat`, `ghost`, `orb`), **9 reactive moods**, zero-re-render cursor eye-tracking, login password-peek, speech bubbles, poke reactions, floating corner companion mode, and **12 TailWolf palettes** — **4.74 KB min+gzip**, **0 runtime dependencies**.

> **Independent Open-Source Disclaimer:** TailWolf UI is an independent open-source project and is not affiliated with, endorsed by, or sponsored by Duolingo, Rive, Lottie, or Tailwind Labs Inc. All 7 character silhouettes are 100% original geometric SVG drawings.

- **Live Playground & Docs:** [https://tailwolf.pages.dev/components/aura-mascot](https://tailwolf.pages.dev/components/aura-mascot)
- **Short npm Alias:** [`aura-mascot`](https://www.npmjs.com/package/aura-mascot) (`0.07 KB` thin re-export)
- **Registry JSON:** [https://tailwolf.pages.dev/r/aura-mascot.json](https://tailwolf.pages.dev/r/aura-mascot.json)

## Install

```bash
pnpm add @tailwolf-ui/aura-mascot
```

Or use the verified short alias:

```bash
pnpm add aura-mascot
```

## Tailwind CSS v4 / v3 Setup

```css
@import "tailwindcss";
@source "../node_modules/@tailwolf-ui/aura-mascot/dist";
```

## Quick Start (Login Password-Peek)

```tsx
import { AuraMascot } from "@tailwolf-ui/aura-mascot";
import { useState } from "react";

export function LoginMascot({
 passwordFocused,
 showPassword,
}: {
 readonly passwordFocused: boolean;
 readonly showPassword: boolean;
}) {
 const [poked, setPoked] = useState(false);

 const mood = poked
  ? "celebrate"
  : passwordFocused
   ? showPassword
    ? "peek"
    : "shy"
   : "idle";

 return (
  <AuraMascot character="wolf" interactive mood="{mood}" onPoke="{()"> setPoked(true)}
   palette="cyan"
   size="lg"
   speech={
    mood === "shy"
     ? "No peeking!"
     : mood === "peek"
      ? "I see a hint!"
      : undefined
   }
  />
 );
}
```

## Honest Bundle Comparison

| Package                         | Approx. Runtime Size | Dependencies | Cursor Eye-Tracking                       |
| :------------------------------ | :------------------: | :----------: | :---------------------------------------- |
| `@tailwolf-ui/aura-mascot`      | **4.74 KB** min+gzip |     `0`      | Built-in (`rAF` + CSS vars, 0 re-renders) |
| Lottie (`lottie-react`)         |      ~60–150 KB      | JSON runtime | Manual                                    |
| Rive (`@rive-app/react-canvas`) |     ~150–400 KB      | WASM runtime | State-machine driven                      |

## License

MIT © [Manoj (`manojspro`)](https://github.com/manojspro)
