import type {
	DayTimePickerPalette,
	DayTimePickerPaletteConfig,
	DayTimePickerShadow,
	DayTimePickerVariant,
} from "./types.js";

/** Joins truthy class names into a single space-separated string. */
export function cn(
	...parts: ReadonlyArray<string | false | null | undefined>
): string {
	return parts.filter(Boolean).join(" ");
}

/** 12 built-in palettes (100% hex parity with TailWolf UI Members #5–#9). */
export const DAY_TIME_PICKER_PALETTES: Readonly<
	Record<DayTimePickerPalette, DayTimePickerPaletteConfig>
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

const DARK_INK_PALETTES = new Set<DayTimePickerPalette>([
	"cyan",
	"turquoise",
	"lime",
	"saffron",
	"amber",
	"yellow",
	"mono",
]);

/** Returns accessible foreground ink color for filled pills in a palette. */
export function getPaletteInk(palette: DayTimePickerPalette): string {
	return DARK_INK_PALETTES.has(palette) ? "#0f172a" : "#ffffff";
}

export interface DayTimeVariantStyles {
	readonly surface: string;
	readonly trigger: string;
	readonly sidebar: string;
	readonly daySize: string;
	readonly defaultShadow: DayTimePickerShadow;
}

/** 6 crisp SaaS visual surface presets. */
export const DAY_TIME_PICKER_VARIANTS: Readonly<
	Record<DayTimePickerVariant, DayTimeVariantStyles>
> = {
	minimal: {
		surface:
			"border border-slate-200/90 bg-white text-slate-900 dark:border-white/10 dark:bg-slate-950 dark:text-slate-100",
		trigger:
			"border border-slate-200/90 bg-white text-slate-900 hover:bg-slate-50 dark:border-white/12 dark:bg-slate-950 dark:text-slate-100 dark:hover:bg-slate-900",
		sidebar: "border-slate-200/80 dark:border-white/10",
		daySize: "h-8 w-8 text-xs",
		defaultShadow: "md",
	},
	bordered: {
		surface:
			"border-2 border-slate-300 bg-white text-slate-900 dark:border-white/20 dark:bg-slate-950 dark:text-slate-100",
		trigger:
			"border-2 border-slate-300 bg-white text-slate-900 hover:border-slate-400 dark:border-white/20 dark:bg-slate-950 dark:text-slate-100 dark:hover:border-white/35",
		sidebar: "border-slate-300 dark:border-white/15",
		daySize: "h-8 w-8 text-xs",
		defaultShadow: "none",
	},
	glass: {
		surface:
			"border border-white/25 bg-white/75 text-slate-900 backdrop-blur-md dark:border-white/15 dark:bg-slate-950/60 dark:text-slate-100",
		trigger:
			"border border-white/25 bg-white/70 text-slate-900 backdrop-blur-md hover:bg-white/85 dark:border-white/15 dark:bg-slate-950/55 dark:text-slate-100 dark:hover:bg-slate-900/70",
		sidebar: "border-white/20 dark:border-white/10",
		daySize: "h-8 w-8 text-xs",
		defaultShadow: "md",
	},
	soft: {
		surface:
			"border border-slate-200/60 bg-slate-50/95 text-slate-900 dark:border-white/8 dark:bg-slate-900/95 dark:text-slate-100",
		trigger:
			"border border-transparent bg-slate-100 text-slate-900 hover:bg-slate-200/70 dark:bg-slate-800/90 dark:text-slate-100 dark:hover:bg-slate-800",
		sidebar: "border-slate-200/70 dark:border-white/8",
		daySize: "h-8 w-8 text-xs",
		defaultShadow: "sm",
	},
	elevated: {
		surface:
			"border border-slate-200/80 bg-white text-slate-900 dark:border-white/12 dark:bg-slate-900 dark:text-slate-100",
		trigger:
			"border border-slate-200/80 bg-white text-slate-900 shadow-sm hover:bg-slate-50 dark:border-white/12 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800",
		sidebar: "border-slate-200/80 dark:border-white/10",
		daySize: "h-9 w-9 text-xs",
		defaultShadow: "lg",
	},
	compact: {
		surface:
			"border border-slate-200/90 bg-white text-slate-900 dark:border-white/10 dark:bg-slate-950 dark:text-slate-100",
		trigger:
			"border border-slate-200/90 bg-white text-slate-900 hover:bg-slate-50 dark:border-white/12 dark:bg-slate-950 dark:text-slate-100",
		sidebar: "border-slate-200/80 dark:border-white/10",
		daySize: "h-7 w-7 text-[11px]",
		defaultShadow: "sm",
	},
};

/** Outer container shadow utility classes (`"glow"` reads `--twdtp-glow`). */
export const DAY_TIME_PICKER_SHADOWS: Readonly<
	Record<DayTimePickerShadow, string>
> = {
	none: "shadow-none",
	sm: "shadow-sm dark:shadow-black/30",
	md: "shadow-lg shadow-slate-900/10 dark:shadow-black/50",
	lg: "shadow-2xl shadow-slate-900/15 dark:shadow-black/70",
	glow: "twdtp-shadow-glow",
};

/** Minimal static CSS tokens for palette accents, range highlights, and reduced motion. */
export const DAY_TIME_PICKER_CSS = `
.twdtp-shadow-glow{box-shadow:0 14px 38px -8px var(--twdtp-glow),0 0 0 1px var(--twdtp-ring)}
.twdtp-focus:focus-visible{outline:2px solid var(--twdtp-p);outline-offset:2px}
.twdtp-selected{background-color:var(--twdtp-p)!important;color:var(--twdtp-ink)!important;font-weight:600}
.twdtp-in-range{background-color:var(--twdtp-tint)!important;color:inherit}
.twdtp-today{box-shadow:inset 0 0 0 1.5px var(--twdtp-p)}
.twdtp-accent{color:var(--twdtp-p)}
.twdtp-pill-active{border-color:var(--twdtp-p)!important;background-color:var(--twdtp-tint)!important;color:var(--twdtp-p)!important}
@media (prefers-reduced-motion:reduce){[data-twdtp-root] *{transition-duration:.01ms!important}}
`.trim();
