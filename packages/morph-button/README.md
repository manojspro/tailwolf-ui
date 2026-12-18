# MorphButton — Lightweight, Zero-Bloat (<3.5 KB) Pure-CSS Animated State & Smart Button for React + Tailwind

Drop in one button that smartly auto-switches through **Idle, Loading, Success, Error & 5s Undo** — pure 60fps CSS motion, **`3.17 KB` min+gzip**, **`0` runtime dependencies**. Replace Framer Motion + Lucide + 50 lines of manual `useState` boilerplate with one accessible Tailwind button built for modern SaaS & AI apps.

Part of **[TailWolf UI](https://tailwolf.pages.dev)** — _"Lightweight, Zero-Bloat React + Tailwind UI Pack for the AI Era."_

[![npm version](https://img.shields.io/npm/v/@tailwolf-ui/morph-button.svg)](https://www.npmjs.com/package/@tailwolf-ui/morph-button)
[![bundle size](https://img.shields.io/bundlephobia/minzip/@tailwolf-ui/morph-button)](https://bundlephobia.com/package/@tailwolf-ui/morph-button)
[![license](https://img.shields.io/npm/l/@tailwolf-ui/morph-button.svg)](./LICENSE)

- **Live 4-Card Interactive Playground:** https://tailwolf.pages.dev/components/morph-button
- **Copy-Paste Registry JSON:** https://tailwolf.pages.dev/r/morph-button.json
- **Short npm Alias:** [`morph-button`](https://www.npmjs.com/package/morph-button) (`0.07 KB` thin re-export)
- **Works With:** React 18 & 19, Next.js (App Router & Pages Router), Vite, Remix / React Router, Astro, and Tailwind CSS v3 & v4.

---

## Install

```bash
# pnpm (recommended)
pnpm add @tailwolf-ui/morph-button

# npm
npm install @tailwolf-ui/morph-button

# yarn
yarn add @tailwolf-ui/morph-button

# bun
bun add @tailwolf-ui/morph-button
```

Prefer a shorter package name? Install the official thin alias (`0.07 KB`):

```bash
pnpm add morph-button
```

### Tailwind CSS Setup (Required — 1 Line)

Because `@tailwolf-ui/morph-button` ships **zero external `.css` files** and zero runtime CSS-in-JS, tell Tailwind to scan its static utility classes:

**Tailwind CSS v4 (`globals.css`):**

```css
@import "tailwindcss";
@source "../node_modules/@tailwolf-ui/morph-button/dist";
```

**Tailwind CSS v3 (`tailwind.config.js`):**

```js
export default {
	content: [
		"./src/**/*.{ts,tsx}",
		"./node_modules/@tailwolf-ui/morph-button/dist/**/*.{js,cjs}",
	],
};
```

_(Prefer zero `node_modules`? Grab the standalone Copy-Paste source or `/r/morph-button.json` at [tailwolf.pages.dev/components/morph-button](https://tailwolf.pages.dev/components/morph-button).)_

---

## Why MorphButton?

On most apps, making a single action button feel alive requires either:

1. Writing **40–60 lines of repetitive `useState` + `try/catch` + `setTimeout`** boilerplate for `isLoading`, `isSuccess`, `isError`, and double-click locking—over and over on every Save, Copy, Pay, and Delete button; **or**
2. Pulling in **45+ KB of Framer Motion + Lucide icons** just to animate one button.

**`@tailwolf-ui/morph-button` solves both in `3.17 KB` min+gzip with `0` dependencies:**

- **Zero-boilerplate async lifecycle:** Pass an `async` function to `onClick` and it automatically handles `idle -> loading -> success / error -> idle`.
- **Accidental double-click shield:** Locks duplicate clicks while `loading` (`aria-busy="true"`) so users never submit a form or payment twice.
- **Built-in 5-second Undo Rescue:** Turn scary destructive actions (_"Delete Project"_) into a smooth `Undo (5s)` countdown with a pure-CSS GPU-shrinking progress bar—no ugly browser `confirm()` alerts.
- **1-prop Copy-to-Clipboard:** Pass `copyText` and get `Copy -> Copied! ✓` with an automatic fallback when `navigator.clipboard` is unavailable.
- **Accessible by default:** Polite `aria-live="polite"` screen-reader announcements once per state change (zero countdown tick spam) + automatic `prefers-reduced-motion` safety.
- **Zero style conflicts:** Drop it in standalone or alongside **Radix UI, shadcn/ui, Headless UI, Magic UI, or Aceternity UI**.

---

## Comparison vs. Popular Alternatives

| Feature                                         | `@tailwolf-ui/morph-button` | Framer Motion + Lucide | Shadcn / Magic UI Animated Buttons |    DIY `useState` Button    |
| :---------------------------------------------- | :-------------------------: | :--------------------: | :--------------------------------: | :-------------------------: |
| **Min + Gzip Size**                             |        **`3.17 KB`**        |        ~45+ KB         |   ~30–45 KB (requires `motion`)    | ~1–2 KB (+ 50 lines/button) |
| **Runtime Dependencies**                        |           **`0`**           |          2–4+          |   2–4+ (`motion`, `clsx`, icons)   |             0–2             |
| **External `.css` Import Required**             |           **No**            |           No           |             Often yes              |           Manual            |
| **Auto-Promise Lifecycle + Double-Click Lock**  |        **Built-in**         |          DIY           |                DIY                 |             DIY             |
| **5s Undo Rescue + GPU Progress Bar**           |        **Built-in**         |          DIY           |                DIY                 |             DIY             |
| **1-Prop Copy-to-Clipboard + Fallback**         |        **Built-in**         |          DIY           |                DIY                 |             DIY             |
| **`prefers-reduced-motion` + `aria-live` A11y** |        **Built-in**         |         Manual         |          Partial / Manual          |        Easy to miss         |
| **Next.js App Router (`"use client"`) & SSR**   |        **Verified**         |  Easy to misconfigure  |               Varies               |           Varies            |

---

## 3 Zero-Boilerplate Modes (Quick Start)

### 1. Auto-Promise Async Mode (Default Smart Mode)

Pass any `async` function to `onClick`. `<MorphButton />` watches the Promise and morphs automatically:

```tsx
import { MorphButton } from "@tailwolf-ui/morph-button";

export function SaveSettingsButton() {
  return (
    <MorphButton "Retry" "Saved!", "Saving...", error: labels="{{" loading: onClick="{async" success: }}> {
        await fetch("/api/settings", { method: "POST" });
      }}
      onError={(err) => console.error(err)}
    >
      Save Changes
    </MorphButton>
  );
}
```

### 2. Built-In 5-Second Undo Rescue Mode

Pair `variant="danger"` with `undoDurationMs={5000}` for destructive actions. Clicking starts a `tabular-nums` countdown with a GPU-composited shrinking bar (`scaleX(1) -> scaleX(0)`). Clicking again cancels via `onUndo`; letting it finish runs `onCommit` (sync or async!):

```tsx
import { MorphButton } from "@tailwolf-ui/morph-button";

export function DeleteProjectButton() {
  return (
    <MorphButton onCommit="{async"> {
        await fetch("/api/project", { method: "DELETE" });
      }}
      onUndo={() => console.log("Deletion cancelled")}
      undoDurationMs={5000}
      variant="danger"
    >
      Delete Project
    </MorphButton>
  );
}
```

### 3. 1-Prop Copy-to-Clipboard Mode

Pass a string or lazy getter `() => string` to `copyText`:

```tsx
import { MorphButton } from "@tailwolf-ui/morph-button";

export function CopyInstallButton() {
	return (
		<MorphButton
			copyText="pnpm add @tailwolf-ui/morph-button"
			size="xs"
			variant="outline"
		>
			Copy
		</MorphButton>
	);
}
```

### Controlled Mode (React Hook Form, TanStack Query, Server Actions)

Pass `status` explicitly whenever external state owns the lifecycle:

```tsx
<MorphButton "error" "idle" "loading" "success" : ? mutation.isError mutation.isPending mutation.isSuccess status="{" }>
  Publish Post
</MorphButton>
```

---

## Visual Variants (6) & Sizes (4)

All **6 variants** and **4 sizes** support **Light & Dark mode** natively and use static Tailwind utility classes.

### Variants (`variant`)

| Variant             | Best Used For                                                         |
| :------------------ | :-------------------------------------------------------------------- |
| `solid` _(default)_ | High-contrast primary CTAs (crisp slate/white dark-light inversion)   |
| `outline`           | Clean SaaS hairline buttons, secondary forms, and copy buttons        |
| `ghost`             | Minimal toolbars, inline code headers, and compact icon actions       |
| `soft`              | Subtle tinted pills for secondary actions and cards                   |
| `glow`              | High-impact hero CTAs with pure-CSS hover glow (0 KB JS, 0% idle CPU) |
| `danger`            | Destructive actions—pairs naturally with `undoDurationMs={5000}`      |

### Sizes (`size`)

| Size             | Ideal Use Case                                                             |
| :--------------- | :------------------------------------------------------------------------- |
| `xs`             | Ultra-compact inline code-block copy buttons, badges, and dense table rows |
| `sm`             | Toolbars, secondary cards, and compact headers                             |
| `md` _(default)_ | Standard SaaS buttons, forms, and dialogs                                  |
| `lg`             | Hero CTAs, checkout buttons, and prominent landing actions                 |

### Maximum Tree-Shaking (`variantPreset`)

Import a single preset object if you want your bundler to tree-shake the other 5 variants:

```tsx
import { MorphButton, glowMorphVariant } from "@tailwolf-ui/morph-button";

<MorphButton size="lg" variantPreset="{glowMorphVariant}">
	Launch App
</MorphButton>;
```

---

## Important Things to Know (Production Notes)

1. **Form Submissions (`type="button"` by default):** `<MorphButton />` defaults to `type="button"` so it never accidentally submits a parent `<form>`. Pass `type="submit"` explicitly when using it as a form submit button.
2. **Safe Unmount Behavior (`commitOnUnmount`):** If a user clicks a 5-second Undo button and navigates away at second 2, `commitOnUnmount` defaults to **`false`**—cancelling the pending timer safely so nothing is silently deleted behind their back. Set `commitOnUnmount={true}` only if you intentionally want navigation to commit immediately.
3. **Reduced Motion (`prefers-reduced-motion`):** All transitions, transforms, and spinner animations include `motion-reduce:*` utilities so motion-sensitive users get crisp, instant state swaps automatically.
4. **Clipboard Fallback:** `copyText` uses `navigator.clipboard.writeText` first and automatically falls back to a hidden `<textarea>` + `document.execCommand("copy")` in older or non-HTTPS contexts. If both fail, the button transitions to `error` and invokes `onError`.
5. **Next.js App Router & SSR:** `"use client";` is preserved on line 1 of both ESM and CJS builds, and initial render never touches `window`, `document`, or `navigator`—preventing hydration mismatches.
6. **Customizing Slots & Labels:** Use `labels` (including dynamic `({ remainingSeconds }) => ...` for `undo`), `icons`, `className`, and `classNames` (`root`, `icon`, `label`, `progressBar`) to match any design system.

---

## Props Reference

| Prop              | Type                                                              | Default    | Description                                                                    |
| :---------------- | :---------------------------------------------------------------- | :--------- | :----------------------------------------------------------------------------- |
| `status`          | `"idle" \| "loading" \| "success" \| "error" \| "undo"`           | Auto       | Controlled status override                                                     |
| `onStatusChange`  | `(status: MorphButtonStatus) => void`                             | —          | Fired on every state transition                                                |
| `variant`         | `"solid" \| "outline" \| "ghost" \| "soft" \| "glow" \| "danger"` | `"solid"`  | Built-in visual variant                                                        |
| `variantPreset`   | `MorphButtonVariantConfig`                                        | —          | Single tree-shakeable or custom variant object (overrides `variant`)           |
| `size`            | `"xs" \| "sm" \| "md" \| "lg"`                                    | `"md"`     | Button size                                                                    |
| `type`            | `"button" \| "submit" \| "reset"`                                 | `"button"` | Native button type                                                             |
| `onClick`         | `(event) => unknown`                                              | —          | Returning a Promise auto-runs `loading -> success/error -> idle`               |
| `resetDelayMs`    | `number`                                                          | `2000`     | Delay before `success` or `error` resets to `idle`                             |
| `undoDurationMs`  | `number`                                                          | —          | Enables Undo Rescue countdown when `> 0` (e.g. `5000`)                         |
| `onCommit`        | `() => unknown`                                                   | —          | Fired when Undo timer finishes (supports async Promises)                       |
| `onUndo`          | `() => void`                                                      | —          | Fired when user clicks during Undo countdown to cancel                         |
| `commitOnUnmount` | `boolean`                                                         | `false`    | Safely cancels pending Undo on unmount unless set to `true`                    |
| `copyText`        | `string \| (() => string)`                                        | —          | Enables 1-prop Copy-to-Clipboard mode                                          |
| `onCopy`          | `(text: string) => void`                                          | —          | Fired after `copyText` succeeds                                                |
| `onError`         | `(error: unknown) => void`                                        | —          | Fired on async `onClick`, async `onCommit`, or copy failure                    |
| `labels`          | `MorphButtonLabels`                                               | Auto       | Custom labels per state (supports `({ remainingSeconds }) => ReactNode`)       |
| `icons`           | `MorphButtonIcons`                                                | Auto       | Custom icons per state (`idle`, `loading`, `success`, `error`, `undo`, `copy`) |
| `classNames`      | `MorphButtonClassNames`                                           | —          | Granular slot overrides (`root`, `icon`, `label`, `progressBar`)               |

_All standard `<button>` HTML attributes and `ref` forwarding (`React.forwardRef`) are supported._

---

## License

MIT © [Manoj (`manojspro`)](https://github.com/manojspro) — Built as part of **[TailWolf UI](https://tailwolf.pages.dev)**.
