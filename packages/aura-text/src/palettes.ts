import type {
	AuraTextPalette,
	AuraTextPaletteConfig,
	AuraTextSpeed,
} from "./types.js";

/** Joins truthy class names into a single string. */
export function cn(
	...parts: ReadonlyArray<string | false | null | undefined>
): string {
	return parts.filter(Boolean).join(" ");
}

/** 12 built-in palettes (100% parity with `hero-backdrop` & `aura-card`). */
export const AURA_TEXT_PALETTES: Readonly<
	Record<AuraTextPalette, AuraTextPaletteConfig>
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

export const AURA_TEXT_SPEED: Readonly<Record<AuraTextSpeed, number>> = {
	slow: 1.6,
	normal: 1,
	fast: 0.55,
};

/** Deterministic Mulberry32 PRNG for SSR-safe `<TextScramble />`. */
export function createPrng(seed: number): () => number {
	let a = seed >>> 0;
	return () => {
		a = (a + 0x6d2b79f5) | 0;
		let t = Math.imul(a ^ (a >>> 15), 1 | a);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}
