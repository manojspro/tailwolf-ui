import type { HTMLAttributes, ReactNode } from "react";

/** Visual surface style for `<FlexTable />`. */
export type FlexTableVariant =
	| "minimal"
	| "bordered"
	| "striped"
	| "glass"
	| "compact"
	| "elevated";

/** 12 accent palettes matching `@tailwolf-ui/hero-backdrop`, `aura-card`, and `aura-text`. */
export type FlexTablePalette =
	| "cyan"
	| "blue"
	| "turquoise"
	| "emerald"
	| "lime"
	| "violet"
	| "saffron"
	| "amber"
	| "yellow"
	| "red"
	| "rose"
	| "mono";

/** Hex color stops for a single palette (100% parity with Members #5–#7). */
export interface FlexTablePaletteConfig {
	readonly primary: string;
	readonly secondary: string;
	readonly accent: string;
}

/** Optional drop-shadow or palette-tinted ambient glow around the table container. */
export type FlexTableShadow = "none" | "sm" | "md" | "lg" | "glow";

/** Display mode: CSS container-query `"auto"` morphing, forced `"table"`, or forced `"cards"`. */
export type FlexTableViewMode = "auto" | "table" | "cards";

/** Horizontal text alignment for a column (right-aligned cells automatically get `tabular-nums`). */
export type FlexTableAlign = "left" | "center" | "right";

/** Controls where a column appears when morphed into mobile cards. */
export type FlexTableMobilePriority = "primary" | "secondary" | "hidden";

/** Active sort direction. */
export type FlexTableSortDirection = "asc" | "desc";

/** Current column sort state. */
export interface FlexTableSortState {
	readonly columnId: string;
	readonly direction: FlexTableSortDirection;
}

/** Minimal column shape accepted by `formatCsv` and `exportToCsv`. */
export interface FlexTableCsvColumn<T> {
	/** Unique column identifier. */
	readonly id: string;
	/** Desktop header label (string headers are reused for CSV when `mobileLabel` is omitted). */
	readonly header?: ReactNode;
	/** Short plain-text label used on mobile cards and CSV headers. */
	readonly mobileLabel?: string;
	/** Property key or getter function used for display, sorting, search, and CSV export. */
	readonly accessor?: keyof T | ((row: T) => unknown);
	/** Optional override returning clean primitive text/numbers for CSV output. */
	readonly exportValue?: (
		row: T,
	) => string | number | boolean | null | undefined;
}

/** Strictly typed column definition for `<FlexTable<T> />`. */
export interface FlexTableColumn<T> extends FlexTableCsvColumn<T> {
	/** Column header displayed in the desktop `<th>` and mobile sort dropdown. */
	readonly header: ReactNode;
	/** Custom cell renderer for rich JSX (badges, avatars, currency pills). */
	readonly cell?: (row: T, index: number) => ReactNode;
	/** Enables clicking header / mobile sort bar to sort by this column. */
	readonly sortable?: boolean;
	/** Custom comparator `(a, b) => number` used when sorting this column. */
	readonly sortFn?: (a: T, b: T) => number;
	/** Whether client search inspects this column (defaults to `true` when `accessor` is set). */
	readonly searchable?: boolean;
	/** Column text alignment (`"right"` adds `tabular-nums`). */
	readonly align?: FlexTableAlign;
	/** Placement in mobile card view: `"primary"` (card header), `"secondary"` (key/value row), or `"hidden"`. */
	readonly mobilePriority?: FlexTableMobilePriority;
	/** Optional extra Tailwind classes applied to this column's `<th>`. */
	readonly headerClassName?: string;
	/** Optional extra Tailwind classes applied to this column's `<td>` / card value. */
	readonly cellClassName?: string;
}

/** Quick filter pill rendered in the table toolbar. */
export interface FlexTableFilter<T> {
	/** Unique filter identifier (e.g. `"all"`, `"paid"`, `"pending"`). */
	readonly id: string;
	/** Human-readable pill label. */
	readonly label: string;
	/** Row predicate for client-side filtering (omit for an "All" pill or when using `manualFiltering`). */
	readonly predicate?: (row: T) => boolean;
	/** Optional explicit badge count (useful with server-side `manualFiltering`). */
	readonly count?: number;
}

/** Slot-level Tailwind class overrides for granular styling. */
export interface FlexTableClassNames {
	readonly root?: string;
	readonly toolbar?: string;
	readonly table?: string;
	readonly header?: string;
	readonly row?: string;
	readonly cell?: string;
	readonly card?: string;
	readonly pagination?: string;
}

/** Options for `exportToCsv`. */
export interface ExportToCsvOptions {
	/** Download filename (`.csv` is appended automatically if omitted). */
	readonly filename?: string;
	/** Include UTF-8 BOM (`\uFEFF`) so Excel renders currency symbols like `₹` and `€` cleanly. */
	readonly includeBom?: boolean;
}

/** Props for `<FlexTable<T> />`. */
export interface FlexTableProps<T>
	extends Omit<HTMLAttributes<HTMLElement>, "title" | "children"> {
	/** Array of row records to display. */
	readonly data: readonly T[];
	/** Strictly typed column definitions written once for both desktop table and mobile cards. */
	readonly columns: readonly FlexTableColumn<T>[];
	/** Deterministic unique row key extractor used for React keys, selection, and expansion. */
	readonly getRowId: (row: T, index: number) => string;
	/** Accessible name for the table region and `<caption>` (defaults to `"Data table"`). */
	readonly caption?: string;
	/** Visual surface preset (`"minimal"` default). */
	readonly variant?: FlexTableVariant;
	/** Accent color palette matching TailWolf UI Members #5–#7 (`"cyan"` default). */
	readonly palette?: FlexTablePalette;
	/** Outer shadow depth or palette-tinted `"glow"` (defaults to `"lg"` on `"elevated"`, `"none"` otherwise). */
	readonly shadow?: FlexTableShadow;
	/** Layout mode: `"auto"` (CSS container query), `"table"`, or `"cards"`. */
	readonly viewMode?: FlexTableViewMode;
	/** Container width in pixels below which `"auto"` morphs into mobile cards (default `680`). */
	readonly cardBreakpointPx?: number;
	/** Shows a compact Table / Cards manual view toggle in the toolbar. */
	readonly showViewToggle?: boolean;
	/** Keeps desktop `<thead>` pinned during vertical scroll inside `maxHeight` (default `true`). */
	readonly stickyHeader?: boolean;
	/** Optional vertical scroll height for desktop table (e.g. `"420px"` or `420`). */
	readonly maxHeight?: string | number;
	/** Controlled active sort state (`null` for unsorted). */
	readonly sort?: FlexTableSortState | null;
	/** Initial uncontrolled sort state. */
	readonly defaultSort?: FlexTableSortState | null;
	/** Callback fired whenever the user changes sort column or direction. */
	readonly onSortChange?: (sort: FlexTableSortState | null) => unknown;
	/** Disables built-in client sorting so you can sort on the server via `onSortChange`. */
	readonly manualSorting?: boolean;
	/** Enables the toolbar instant search input. */
	readonly searchable?: boolean;
	/** Controlled search query string. */
	readonly search?: string;
	/** Initial uncontrolled search query. */
	readonly defaultSearch?: string;
	/** Callback fired whenever the search input changes. */
	readonly onSearchChange?: (query: string) => unknown;
	/** Placeholder text for the search input (default `"Search..."`). */
	readonly searchPlaceholder?: string;
	/** Optional quick filter pills shown in the toolbar. */
	readonly filters?: readonly FlexTableFilter<T>[];
	/** Controlled active filter pill ID. */
	readonly activeFilterId?: string;
	/** Initial uncontrolled active filter pill ID (defaults to first filter ID). */
	readonly defaultFilterId?: string;
	/** Callback fired whenever the user selects a filter pill. */
	readonly onFilterChange?: (filterId: string) => unknown;
	/** Disables built-in client search & pill filtering for server-side filtering. */
	readonly manualFiltering?: boolean;
	/** Enables synchronized checkboxes on desktop rows and mobile cards. */
	readonly selectable?: boolean;
	/** Controlled selected row IDs. */
	readonly selectedIds?: readonly string[];
	/** Initial uncontrolled selected row IDs. */
	readonly defaultSelectedIds?: readonly string[];
	/** Callback fired whenever row selection changes. */
	readonly onSelectionChange?: (
		ids: readonly string[],
		selectedRows: readonly T[],
	) => unknown;
	/** Renders contextual bulk action buttons when one or more rows are selected. */
	readonly renderBulkActions?: (
		selectedRows: readonly T[],
		clearSelection: () => void,
	) => ReactNode;
	/** Enables expandable inline row details on both desktop rows and mobile cards. */
	readonly renderExpandedRow?: (row: T) => ReactNode;
	/** Controlled expanded row IDs. */
	readonly expandedIds?: readonly string[];
	/** Initial uncontrolled expanded row IDs. */
	readonly defaultExpandedIds?: readonly string[];
	/** Callback fired whenever expanded rows change. */
	readonly onExpandedChange?: (ids: readonly string[]) => unknown;
	/** Enables pagination controls and client row slicing (default `false`). */
	readonly paginate?: boolean;
	/** Rows per page when `paginate` is enabled (default `10`). */
	readonly pageSize?: number;
	/** Optional rows-per-page dropdown options (e.g. `[5, 10, 25]`). */
	readonly pageSizeOptions?: readonly number[];
	/** Controlled 1-based current page number. */
	readonly page?: number;
	/** Initial uncontrolled 1-based page number (default `1`). */
	readonly defaultPage?: number;
	/** Total item count across all pages (used with `manualPagination`). */
	readonly totalItems?: number;
	/** Callback fired whenever the current page changes. */
	readonly onPageChange?: (page: number) => unknown;
	/** Callback fired whenever the user picks a new page size. */
	readonly onPageSizeChange?: (pageSize: number) => unknown;
	/** Disables client page slicing for server-side pagination. */
	readonly manualPagination?: boolean;
	/** Shows shape-matched zero-CLS desktop skeleton rows and mobile skeleton cards. */
	readonly loading?: boolean;
	/** Number of shimmer skeleton rows/cards rendered while `loading` is true (default `5`). */
	readonly skeletonRows?: number;
	/** Custom content shown when `data` is empty. */
	readonly emptyState?: ReactNode;
	/** Custom content shown when search/filters match zero rows. */
	readonly noResultsState?: ReactNode;
	/** Renders a toolbar button to export filtered (or selected) rows as formula-safe CSV. */
	readonly enableCsvExport?: boolean;
	/** Downloaded CSV filename (default `"export.csv"`). */
	readonly csvFilename?: string;
	/** Label for the CSV export button (default `"Export CSV"`). */
	readonly csvExportLabel?: string;
	/** Optional callback fired when clicking a data row or card surface. */
	readonly onRowClick?: (row: T) => unknown;
	/** Optional custom action slot rendered on the right side of the toolbar. */
	readonly toolbarActions?: ReactNode;
	/** Slot-level class overrides. */
	readonly classNames?: FlexTableClassNames;
}
