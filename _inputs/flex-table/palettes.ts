import type {
	FlexTableAlign,
	FlexTablePalette,
	FlexTablePaletteConfig,
	FlexTableShadow,
	FlexTableVariant,
} from "./types.js";

/** Joins truthy class names into a single space-separated string. */
export function cn(
	...parts: ReadonlyArray<string | false | null | undefined>
): string {
	return parts.filter(Boolean).join(" ");
}

/** 12 built-in palettes (100% hex parity with `@tailwolf-ui/hero-backdrop`, `aura-card` & `aura-text`). */
export const FLEX_TABLE_PALETTES: Readonly<
	Record<FlexTablePalette, FlexTablePaletteConfig>
> = {
	cyan: { primary: "#22d3ee", secondary: "#38bdf8", accent: "#818cf8" },
	blue: { primary: "#3b82f6", secondary: "#2563eb", accent: "#60a5fa" },
	turquoise: { primary: "#2dd4bf", secondary: "#06b6d4", accent: "#5eead4" },
	emerald: { primary: "#10b981", secondary: "#34d399", accent: "#2dd4bf" },
	lime: { primary: "#84cc16", secondary: "#22c55e", accent: "#bef264" },
	violet: { primary: "#8b5cf6", secondary: "#a855f7", accent: "#c084fc" },
	saffron: { primary: "#ff9933", secondary: "#f97316", accent: "#fbbf24" },
	amber: { primary: "#f59e0b", secondary: "#fb923c", accent: "#fde047" },
	yellow: { primary: "#eab308", secondary: "#facc15", accent: "#fef08a" },
	red: { primary: "#ef4444", secondary: "#dc2626", accent: "#f87171" },
	rose: { primary: "#f43f5e", secondary: "#ec4899", accent: "#fb7185" },
	mono: { primary: "#e2e8f0", secondary: "#94a3b8", accent: "#ffffff" },
};

/** Visual surface tokens for all 6 SaaS variants. */
export interface FlexTableVariantStyles {
	readonly root: string;
	readonly header: string;
	readonly row: string;
	readonly cell: string;
	readonly card: string;
	readonly defaultShadow: FlexTableShadow;
}

export const FLEX_TABLE_VARIANTS: Readonly<
	Record<FlexTableVariant, FlexTableVariantStyles>
> = {
	minimal: {
		root: "border border-slate-200/90 bg-white text-slate-900 dark:border-white/10 dark:bg-slate-950/90 dark:text-slate-100",
		header:
			"border-b border-slate-200/90 bg-slate-50/95 text-slate-600 dark:border-white/10 dark:bg-slate-900/95 dark:text-slate-300",
		row: "border-b border-slate-100 hover:bg-slate-50/80 dark:border-white/5 dark:hover:bg-white/[0.03]",
		cell: "px-4 py-3 text-sm",
		card: "border border-slate-200/90 bg-white dark:border-white/10 dark:bg-slate-900/60",
		defaultShadow: "none",
	},
	bordered: {
		root: "border border-slate-300 bg-white text-slate-900 dark:border-white/15 dark:bg-slate-950 dark:text-slate-100",
		header:
			"border-b border-slate-300 bg-slate-100/95 text-slate-700 dark:border-white/15 dark:bg-slate-900 dark:text-slate-200",
		row: "border-b border-slate-200 hover:bg-slate-50 dark:border-white/10 dark:hover:bg-white/[0.04] [&>td]:border-r [&>td]:border-slate-200/80 [&>td:last-child]:border-r-0 dark:[&>td]:border-white/10",
		cell: "px-4 py-3 text-sm",
		card: "border border-slate-300 bg-white dark:border-white/15 dark:bg-slate-900/75",
		defaultShadow: "none",
	},
	striped: {
		root: "border border-slate-200/90 bg-white text-slate-900 dark:border-white/10 dark:bg-slate-950/90 dark:text-slate-100",
		header:
			"border-b border-slate-200 bg-slate-100/95 text-slate-700 dark:border-white/10 dark:bg-slate-900 dark:text-slate-200",
		row: "border-b border-slate-100 odd:bg-slate-50/70 hover:bg-slate-100/70 dark:border-white/5 dark:odd:bg-white/[0.025] dark:hover:bg-white/[0.05]",
		cell: "px-4 py-3 text-sm",
		card: "border border-slate-200/90 bg-white odd:bg-slate-50/70 dark:border-white/10 dark:bg-slate-900/60 dark:odd:bg-slate-900/90",
		defaultShadow: "none",
	},
	glass: {
		root: "border border-white/25 bg-white/70 text-slate-900 backdrop-blur-md dark:border-white/15 dark:bg-slate-950/55 dark:text-slate-100",
		header:
			"border-b border-white/25 bg-white/80 text-slate-700 backdrop-blur-md dark:border-white/15 dark:bg-slate-900/80 dark:text-slate-200",
		row: "border-b border-white/15 hover:bg-white/40 dark:border-white/10 dark:hover:bg-white/[0.06]",
		cell: "px-4 py-3 text-sm",
		card: "border border-white/25 bg-white/60 backdrop-blur-md dark:border-white/15 dark:bg-slate-900/50",
		defaultShadow: "sm",
	},
	compact: {
		root: "border border-slate-200/90 bg-white text-slate-900 dark:border-white/10 dark:bg-slate-950/90 dark:text-slate-100",
		header:
			"border-b border-slate-200/90 bg-slate-50/95 text-slate-600 dark:border-white/10 dark:bg-slate-900/95 dark:text-slate-300",
		row: "border-b border-slate-100 hover:bg-slate-50/80 dark:border-white/5 dark:hover:bg-white/[0.03]",
		cell: "px-3 py-1.5 text-xs",
		card: "border border-slate-200/90 bg-white dark:border-white/10 dark:bg-slate-900/60",
		defaultShadow: "none",
	},
	elevated: {
		root: "border border-slate-200/80 bg-white text-slate-900 dark:border-white/12 dark:bg-slate-900/95 dark:text-slate-100",
		header:
			"border-b border-slate-200/80 bg-slate-50/95 text-slate-700 dark:border-white/10 dark:bg-slate-950/90 dark:text-slate-200",
		row: "border-b border-slate-100 hover:bg-slate-50/90 dark:border-white/8 dark:hover:bg-white/[0.04]",
		cell: "px-4 py-3.5 text-sm",
		card: "border border-slate-200/80 bg-white shadow-sm dark:border-white/12 dark:bg-slate-950/75",
		defaultShadow: "lg",
	},
};

/** Outer container shadow utility map (`"glow"` uses the active palette's `--twft-glow` CSS var). */
export const FLEX_TABLE_SHADOWS: Readonly<Record<FlexTableShadow, string>> = {
	none: "shadow-none",
	sm: "shadow-sm dark:shadow-black/30",
	md: "shadow-md dark:shadow-black/45",
	lg: "shadow-xl shadow-slate-900/10 dark:shadow-black/60",
	glow: "twft-shadow-glow",
};

/** Alignment utility classes (`"right"` enforces `tabular-nums` for crisp financial columns). */
export const ALIGN_CLASS: Readonly<Record<FlexTableAlign, string>> = {
	left: "text-left",
	center: "text-center",
	right: "text-right tabular-nums",
};
