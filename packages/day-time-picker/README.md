# DayTimePicker — Lightweight, Zero-Bloat (<8.5 KB) Date, DateRange & Time Picker with Presets for React + Tailwind

**Single date, dual-month date range, 12h/24h time picker, quick SaaS presets & min/max disabled dates — powered by native `Intl`, `8.32 KB` min+gzip, `0` runtime dependencies. Skip 50+ KB of `react-day-picker`, `date-fns` & Radix Popover.**

[![npm version](https://img.shields.io/npm/v/@tailwolf-ui/day-time-picker.svg)](https://www.npmjs.com/package/@tailwolf-ui/day-time-picker)
[![bundle size](https://img.shields.io/bundlephobia/minzip/@tailwolf-ui/day-time-picker)](https://bundlephobia.com/package/@tailwolf-ui/day-time-picker)
[![license](https://img.shields.io/npm/l/@tailwolf-ui/day-time-picker.svg)](./LICENSE)

**Wolf Pack Member #10** in **[TailWolf UI](https://tailwolf.pages.dev)** — 10 standalone zero-dependency React + Tailwind packages totaling just `53.99 KB` min+gzip.

- **Interactive Studio & `<FlexTable />` Pairing Demo:** [https://tailwolf.pages.dev/components/day-time-picker](https://tailwolf.pages.dev/components/day-time-picker)
- **Copy-Paste Registry JSON:** [https://tailwolf.pages.dev/r/day-time-picker.json](https://tailwolf.pages.dev/r/day-time-picker.json)
- **AI / LLM Docs:** [https://tailwolf.pages.dev/llms/components/day-time-picker.txt](https://tailwolf.pages.dev/llms/components/day-time-picker.txt)
- **Short npm Alias:** [`day-time-picker`](https://www.npmjs.com/package/day-time-picker) (`0.07 KB` thin re-export)
- **Source (MIT):** [https://github.com/manojspro/tailwolf-ui](https://github.com/manojspro/tailwolf-ui)

Works with **React 18 & 19**, **Next.js (App Router & Pages Router)**, **Vite**, **Remix / React Router**, **Astro**, and **Tailwind CSS v3 & v4**.

---

## Why Install `@tailwolf-ui/day-time-picker`?

- **Zero `date-fns` / `dayjs` / `react-day-picker` / Radix Bloat:** Pure DST-safe local tuple math (`new Date(y, m, d, hh, mm)`) + native browser `Intl.DateTimeFormat` (`en-US`, `en-IN`, `en-GB`, `de-DE`, etc.) in **`8.32 KB` min+gzip** and **`0` runtime dependencies**.
- **Single Date + Dual-Month Range + Live Hover Preview:** Shows 2 months side-by-side on desktop (`md:grid-cols-2`) and auto-stacks on mobile, with fast Month & Year jump dropdowns and automatic start/end reverse-click swapping.
- **Built-In 12h / 24h Time Picker + Same-Day Guard:** Configurable `minuteStep` (`1 | 5 | 10 | 15 | 30`), optional `showSeconds`, `AM/PM` toggle, and automatic same-day clamping so `start <= end` is always valid.
- **Quick SaaS Presets + Indian FY Helper:** Built-in _Today, Yesterday, Last 7 Days, Last 30 Days, This Month, Last Month_ plus exported `indianFiscalYearPreset()` (`Apr 1 – Mar 31`).
- **Booking & Business Rules:** `minDate`, `maxDate`, `disableWeekends`, `disabledDates` (array or predicate), `minRangeDays`, `maxRangeDays`, and `allowDisabledInRange={false}` to block spans crossing unavailable dates.
- **Popover or Inline + Smart `confirm` Mode:** Escape & outside-click close with focus return, 1-click Clear (`×`), and automatic Cancel / Apply draft buttons when `enableTime` is enabled.
- **SSR & Hydration Safe:** Never triggers UTC-vs-IST `new Date()` hydration mismatches in Next.js App Router (`referenceDate`, `defaultMonth`, and injectable `clock` supported).
- **6 SaaS Variants × 12 TailWolf Palettes × 5 Shadows:** `minimal`, `bordered`, `glass` (pairs over `@tailwolf-ui/hero-backdrop`), `soft`, `elevated`, `compact` + `shadow="none" | "sm" | "md" | "lg" | "glow"`.

---

## Installation

```bash
pnpm add @tailwolf-ui/day-time-picker
```

Or use the short-name alias (`0.07 KB`):

```bash
pnpm add day-time-picker
```

### Tailwind CSS Setup (1 Line)

**Tailwind CSS v4** (`globals.css`):

```css
@import "tailwindcss";
@source "../node_modules/@tailwolf-ui/day-time-picker/dist";
```

**Tailwind CSS v3** (`tailwind.config.js`):

```js
content: [
	"./src/**/*.{ts,tsx}",
	"./node_modules/@tailwolf-ui/day-time-picker/dist/**/*.js",
];
```

---

## Quick Start

### 1. Dual-Month DateRange + 12h Time Picker with Presets

```tsx
"use client";

import { useState } from "react";
import {
  DayTimePicker,
  type DayTimeRange,
  createDefaultPresets,
  indianFiscalYearPreset,
} from "@tailwolf-ui/day-time-picker";

export function AnalyticsDateFilter() {
  const [range, setRange] = useState<DayTimeRange null |>(null);

  return (
    <DayTimePicker enableTime indianFiscalYearPreset()]} label="Reporting Window" locale="en-IN" minuteStep="{15}" mode="range" onRangeChange="{setRange}" palette="cyan" presets="{[...createDefaultPresets()," rangeValue="{range}" shadow="md" timeFormat="12h" variant="minimal"/>
  );
}
```

### 2. Inline Single Date + 24h Time Booking Picker

```tsx
"use client";

import { useState } from "react";
import { DayTimePicker } from "@tailwolf-ui/day-time-picker";

export function AppointmentPicker() {
  const [date, setDate] = useState<Date null |>(null);

  return (
    <DayTimePicker disableWeekends enableTime inline mode="single" onChange="{setDate}" palette="saffron" presets="{false}" shadow="glow" timeFormat="24h" value="{date}" variant="glass" weekStartsOn="{1}"/>
  );
}
```

---

## Honest Comparison

| Feature                             | `@tailwolf-ui/day-time-picker` | `react-day-picker` + `date-fns` + Radix + Lucide | MUI X DateRangePicker        |
| :---------------------------------- | :----------------------------- | :----------------------------------------------- | :--------------------------- |
| **Min + Gzip Size**                 | **`8.32 KB`**                  | `~50–85+ KB` combined                            | `120–200+ KB`                |
| **Runtime Dependencies**            | **`0`**                        | 4+ separate packages                             | MUI + Emotion + Date adapter |
| **Dual-Month DateRange**            | Built-in (MIT)                 | DIY popover + styling                            | Paid Pro License             |
| **12h / 24h Time + Same-Day Guard** | Built-in                       | DIY                                              | Separate component / Paid    |
| **SaaS Presets + Indian FY**        | Built-in                       | DIY                                              | Paid Pro License             |
| **Localization**                    | Native `Intl` (`0 KB`)         | Locale bundles                                   | Adapter locales              |
| **License**                         | **MIT Free Forever**           | MIT                                              | Commercial Pro for Range     |

---

## Key Props

| Prop                                       | Type                                       | Default                       | Description                                                              |
| :----------------------------------------- | :----------------------------------------- | :---------------------------- | :----------------------------------------------------------------------- |
| `mode`                                     | `"single" \| "range"`                      | `"range"`                     | Single date/time or start–end range                                      |
| `value` / `onChange`                       | `Date \| null` / callback                  | `—`                           | Controlled single date/time (`defaultValue` for uncontrolled)            |
| `rangeValue` / `onRangeChange`             | `DayTimeRange \| null` / callback          | `—`                           | Controlled `{ start, end }` range (`defaultRangeValue` for uncontrolled) |
| `numberOfMonths`                           | `1 \| 2`                                   | `2` (range) / `1` (single)    | Side-by-side desktop months (auto-stacks on mobile)                      |
| `enableTime` / `timeFormat`                | `boolean` / `"12h" \| "24h"`               | `false` / `"12h"`             | Built-in Start/End time selectors with same-day guard                    |
| `minuteStep` / `showSeconds`               | `1 \| 5 \| 10 \| 15 \| 30` / `boolean`     | `5` / `false`                 | Minute interval and optional seconds selector                            |
| `presets`                                  | `boolean \| DayTimePreset[]`               | `true` (range)                | Built-in SaaS presets or custom array                                    |
| `minDate` / `maxDate` / `disableWeekends`  | `Date` / `Date` / `boolean`                | `—`                           | Date bounds and weekend blocking                                         |
| `disabledDates` / `allowDisabledInRange`   | `Date[] \| (d) => boolean` / `boolean`     | `—` / `true`                  | Block specific dates and optionally block ranges spanning them           |
| `minRangeDays` / `maxRangeDays`            | `number`                                   | `—`                           | Minimum / maximum inclusive days in a range                              |
| `inline` / `popoverAlign` / `clearable`    | `boolean` / `"start" \| "end"` / `boolean` | `false` / `"start"` / `true`  | Inline calendar card or floating popover trigger                         |
| `applyMode`                                | `"instant" \| "confirm"`                   | Auto (`confirm` w/ time)      | Instant commit or Cancel / Apply draft footer                            |
| `locale` / `weekStartsOn`                  | `string` / `0 \| 1`                        | `"en-US"` / `0`               | Native `Intl` locale and Sunday/Monday week start                        |
| `referenceDate` / `defaultMonth` / `clock` | `Date` / `Date` / `{ now: () => number }`  | `—`                           | Deterministic SSR & test clock anchors                                   |
| `variant` / `palette` / `shadow`           | 6 variants / 12 palettes / 5 shadows       | `"minimal"` / `"cyan"` / Auto | TailWolf UI styling parity                                               |

---

## License

MIT © [Manoj (`manojspro`)](https://github.com/manojspro) — Part of **[TailWolf UI](https://tailwolf.pages.dev)** by **[MPrifact](https://mprifact.com)**.

_TailWolf UI is an independent open-source project and is not affiliated with Tailwind Labs Inc., MUI, or Radix UI._
