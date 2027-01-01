# FlexTable — Lightweight, Zero-Bloat (<8.5 KB) Responsive Table That Auto-Morphs Into Mobile Cards for React + Tailwind

**Write your columns once: get a sticky-header spreadsheet on desktop that auto-morphs into clean mobile cards on phones — with sort, filter, mobile sort bar, pagination, bulk select, shadows & built-in CSV export in `8.26 KB` min+gzip and `0` runtime dependencies.**

[![npm version](https://img.shields.io/npm/v/@tailwolf-ui/flex-table.svg)](https://www.npmjs.com/package/@tailwolf-ui/flex-table)
[![bundle size](https://img.shields.io/bundlephobia/minzip/@tailwolf-ui/flex-table)](https://bundlephobia.com/package/@tailwolf-ui/flex-table)
[![license](https://img.shields.io/npm/l/@tailwolf-ui/flex-table.svg)](./LICENSE)

Part of **[TailWolf UI](https://tailwolf.pages.dev)** — the modular React + Tailwind component pack where every component ships standalone with zero heavy runtime dependencies.

- **Interactive Width-Slider Playground (`360px ↔ 100%`):** [https://tailwolf.pages.dev/components/flex-table](https://tailwolf.pages.dev/components/flex-table)
- **Copy-Paste Registry JSON:** [https://tailwolf.pages.dev/r/flex-table.json](https://tailwolf.pages.dev/r/flex-table.json)
- **AI / LLM Docs:** [https://tailwolf.pages.dev/llms/components/flex-table.txt](https://tailwolf.pages.dev/llms/components/flex-table.txt)
- **Short npm Alias:** [`table-to-cards`](https://www.npmjs.com/package/table-to-cards) (`0.07 KB` thin re-export)
- **Source (MIT):** [https://github.com/manojspro/tailwolf-ui](https://github.com/manojspro/tailwolf-ui)

Works with **React 18 & 19**, **Next.js (App Router & Pages Router)**, **Vite**, **Remix / React Router**, **Astro**, and **Tailwind CSS v3 & v4**.

---

## Why Install `@tailwolf-ui/flex-table`?

- **Pure CSS Container-Query Auto-Morphing (Zero SSR Flash):** Uses `container-type: inline-size` with configurable `cardBreakpointPx` (default `680`). Works inside narrow sidebars, split panes, modals, and smartphones with **zero** `window.innerWidth` hydration mismatches and **zero** extra Tailwind plugins.
- **Built-In Mobile Sort Bar:** When desktop column headers hide on narrow screens, a compact `Sort by: [Column ▼] [↑/↓]` bar appears automatically so phone users never lose sorting.
- **Smart Mobile Column Priority:** Tag columns as `mobilePriority: "primary"` (card header), `"secondary"` (`Label : Value` rows), or `"hidden"` (desktop-only) so mobile cards stay uncluttered.
- **Client Auto + Server Manual Hooks:** Built-in sorting, instant search, quick filter pills with counts, synchronized bulk selection, expandable row details, and pagination — plus `manualSorting`, `manualFiltering`, and `manualPagination` for 100k-row backend APIs.
- **Excel Formula-Injection-Safe CSV Export:** Built-in toolbar export + standalone `formatCsv()` and `exportToCsv()` utilities that neutralize leading `=`, `+`, `-`, `@`, `\t`, `\r` attacks and include a UTF-8 BOM so `₹` and `€` open cleanly in Excel.
- **6 SaaS Variants × 12 Matching TailWolf Palettes × 5 Shadows:** `minimal`, `bordered`, `striped`, `glass` (floats cleanly over `@tailwolf-ui/hero-backdrop`), `compact`, and `elevated` — plus `shadow="none" | "sm" | "md" | "lg" | "glow"`.

### Best Use Cases

- SaaS admin dashboards, billing & invoice histories, and order tables
- E-commerce & CRM lists that must stay readable on mobile without horizontal scroll bars
- Split-pane and sidebar analytics panels where viewport media queries break
- AI analytics & agent run logs paired with TailWolf UI (`@tailwolf-ui/hero-backdrop`, `aura-card`, `aura-text`)

---

## Installation

```bash
pnpm add @tailwolf-ui/flex-table
```

Or use the short-name alias (`0.07 KB`):

```bash
pnpm add table-to-cards
```

### Tailwind CSS Setup (1 Line)

**Tailwind CSS v4** (`globals.css`):

```css
@import "tailwindcss";
@source "../node_modules/@tailwolf-ui/flex-table/dist";
```

**Tailwind CSS v3** (`tailwind.config.js`):

```js
content: [
	"./src/**/*.{ts,tsx}",
	"./node_modules/@tailwolf-ui/flex-table/dist/**/*.js",
];
```

---

## Quick Start

```tsx
"use client";

import {
  FlexTable,
  type FlexTableColumn,
  type FlexTableFilter,
} from "@tailwolf-ui/flex-table";

interface Order {
  id: string;
  customer: string;
  status: "paid" | "pending" | "refunded";
  amount: number;
  plan: string;
}

const columns: FlexTableColumn<Order>[] = [
  {
    id: "customer",
    header: "Customer",
    accessor: "customer",
    sortable: true,
    mobilePriority: "primary",
  },
  {
    id: "id",
    header: "Order",
    accessor: "id",
    mobilePriority: "primary",
  },
  {
    id: "status",
    header: "Status",
    accessor: "status",
    sortable: true,
    mobilePriority: "secondary",
  },
  {
    id: "amount",
    header: "Amount",
    accessor: "amount",
    sortable: true,
    align: "right",
    mobileLabel: "Total",
    cell: (row) => `₹${row.amount.toLocaleString("en-IN")}`,
    exportValue: (row) => row.amount,
  },
  {
    id: "plan",
    header: "Plan",
    accessor: "plan",
    mobilePriority: "hidden",
  },
];

const filters: FlexTableFilter<Order>[] = [
  { id: "all", label: "All" },
  { id: "paid", label: "Paid", predicate: (row) => row.status === "paid" },
  { id: "pending", label: "Pending", predicate: (row) => row.status === "pending" },
];

export function OrdersTable({ orders }: { orders: Order[] }) {
  return (
    <FlexTable caption="SaaS Orders" columns="{columns}" data="{orders}" enableCsvExport filters="{filters}" getRowId="{(row)"> row.id}
      paginate
      pageSize={8}
      palette="cyan"
      renderExpandedRow={(row) => (
        <div>
          Plan: {row.plan} · Order #{row.id}
        </div>
      )}
      searchable
      selectable
      shadow="md"
      showViewToggle
      variant="minimal"
    />
  );
}
```

### Standalone Formula-Safe CSV Export

```ts
import {
	exportToCsv,
	formatCsv,
	sanitizeCsvCell,
} from "@tailwolf-ui/flex-table";

exportToCsv(orders, columns, { filename: "saas-orders.csv" });
```

---

## Honest Comparison

| Feature                               | `@tailwolf-ui/flex-table` | AG Grid Community     | MUI DataGrid   | Unstyled TanStack Table |
| :------------------------------------ | :------------------------ | :-------------------- | :------------- | :---------------------- |
| **Min + Gzip Size**                   | **`8.26 KB`**             | `100–250+ KB`         | `90–180+ KB`   | `~15 KB` _(unstyled)_   |
| **Runtime Dependencies**              | **`0`**                   | Heavy bundle          | MUI + Emotion  | `0` _(manual UI)_       |
| **Auto Desktop Table → Mobile Cards** | Built-in (`@container`)   | Paid / DIY            | DIY            | DIY                     |
| **Mobile Sort Bar**                   | Built-in                  | DIY                   | DIY            | DIY                     |
| **Formula-Safe CSV Export**           | Built-in (MIT)            | Paid Enterprise       | Paid Pro       | DIY                     |
| **Bulk Select + Expand + Skeletons**  | Built-in                  | Varies                | Varies         | DIY                     |
| **License**                           | **MIT Free Forever**      | MIT + Paid Enterprise | MIT + Paid Pro | MIT                     |

---

## Key Props

| Prop                                        | Type                                                                                                                                  | Default                  | Description                                                                                  |
| :------------------------------------------ | :------------------------------------------------------------------------------------------------------------------------------------ | :----------------------- | :------------------------------------------------------------------------------------------- |
| `data`                                      | `readonly T[]`                                                                                                                        | Required                 | Array of row records                                                                         |
| `columns`                                   | `readonly FlexTableColumn<T>[]`                                                                                                       | Required                 | Typed column defs (`accessor`, `cell`, `sortable`, `align`, `mobilePriority`, `exportValue`) |
| `getRowId`                                  | `(row: T, index: number) => string`                                                                                                   | Required                 | Deterministic unique row ID extractor                                                        |
| `variant`                                   | `"minimal" \| "bordered" \| "striped" \| "glass" \| "compact" \| "elevated"`                                                          | `"minimal"`              | Surface style preset                                                                         |
| `palette`                                   | `"cyan" \| "blue" \| "turquoise" \| "emerald" \| "lime" \| "violet" \| "saffron" \| "amber" \| "yellow" \| "red" \| "rose" \| "mono"` | `"cyan"`                 | 12 matching TailWolf accent palettes                                                         |
| `shadow`                                    | `"none" \| "sm" \| "md" \| "lg" \| "glow"`                                                                                            | Auto                     | Outer drop shadow or palette-tinted ambient glow                                             |
| `viewMode`                                  | `"auto" \| "table" \| "cards"`                                                                                                        | `"auto"`                 | Container-query auto morph or forced view                                                    |
| `cardBreakpointPx`                          | `number`                                                                                                                              | `680`                    | Container width (px) where `"auto"` morphs into cards                                        |
| `showViewToggle`                            | `boolean`                                                                                                                             | `false`                  | Manual Table / Cards switcher in toolbar                                                     |
| `stickyHeader` / `maxHeight`                | `boolean` / `string \| number`                                                                                                        | `true` / `—`             | Sticky desktop headers inside scrollable height                                              |
| `searchable` / `filters`                    | `boolean` / `FlexTableFilter<T>[]`                                                                                                    | `false` / `—`            | Instant search input + quick filter pills with counts                                        |
| `selectable` / `renderBulkActions`          | `boolean` / callback                                                                                                                  | `false` / `—`            | Synchronized checkboxes + floating bulk action bar                                           |
| `renderExpandedRow`                         | `(row: T) => ReactNode`                                                                                                               | `—`                      | Expandable inline detail drawer on rows & cards                                              |
| `paginate` / `pageSize` / `pageSizeOptions` | `boolean` / `number` / `number[]`                                                                                                     | `false` / `10`           | Client or server (`manualPagination`) pagination                                             |
| `enableCsvExport` / `csvFilename`           | `boolean` / `string`                                                                                                                  | `false` / `"export.csv"` | Formula-safe CSV export (selected or filtered rows)                                          |
| `loading` / `skeletonRows`                  | `boolean` / `number`                                                                                                                  | `false` / `5`            | Zero-CLS shape-matched desktop & mobile skeletons                                            |
| `classNames`                                | `FlexTableClassNames`                                                                                                                 | `—`                      | Slot overrides (`root`, `toolbar`, `table`, `header`, `row`, `cell`, `card`, `pagination`)   |

---

## License

MIT © [Manoj (`manojspro`)](https://github.com/manojspro) — Part of **[TailWolf UI](https://tailwolf.pages.dev)** by **[MPrifact](https://mprifact.com)** ([More Open-Source Packages](https://mprifact-hub.pages.dev)).

_TailWolf UI is an independent open-source project and is not affiliated with Tailwind Labs Inc._
