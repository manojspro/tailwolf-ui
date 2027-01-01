# table-to-cards

## 1.0.0

### Major Changes

- Release v1.0.0 of FlexTable (`@tailwolf-ui/flex-table` and short alias `table-to-cards`):
  - Zero-dependency (`8.26 KB` min+gzip) React 18/19 + Tailwind CSS v3/v4 responsive data table that auto-morphs into clean mobile cards via pure CSS Container Queries (`container-type: inline-size`) with zero SSR hydration flash.
  - Built-in desktop sorting + automatic Mobile Sort Bar, instant search, quick filter pills with counts, synchronized bulk row selection + bulk action bar, expandable row details, client & server (`manual*`) pagination, and zero-CLS shimmer skeletons.
  - Built-in Excel formula-injection-safe CSV export (`exportToCsv`, `formatCsv`, `sanitizeCsvCell`) with RFC 4180 escaping and UTF-8 BOM support.
  - 6 SaaS visual variants (`minimal`, `bordered`, `striped`, `glass`, `compact`, `elevated`), 12 matching TailWolf palettes, and 5 shadow modes (`none`, `sm`, `md`, `lg`, `glow`).

### Patch Changes

- Updated dependencies
  - @tailwolf-ui/flex-table@1.0.0
