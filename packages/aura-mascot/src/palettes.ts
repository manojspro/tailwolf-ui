import type {
	AuraMascotCharacter,
	AuraMascotMood,
	AuraMascotPalette,
	AuraMascotPaletteConfig,
	AuraMascotSize,
} from "./types.js";

/** Joins truthy class names into a single string. */
export function cn(
	...parts: ReadonlyArray<string | false | null | undefined>
): string {
	return parts.filter(Boolean).join(" ");
}

/** 12 built-in TailWolf palettes (100% hex parity with Members #5–#8). */
export const AURA_MASCOT_PALETTES: Readonly<
	Record<AuraMascotPalette, AuraMascotPaletteConfig>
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

/** Pixel dimensions for the 5 responsive mascot size presets. */
export const AURA_MASCOT_SIZES: Readonly<Record<AuraMascotSize, number>> = {
	xs: 48,
	sm: 72,
	md: 112,
	lg: 152,
	xl: 200,
};

/** Ordered list of all 7 original characters. */
export const AURA_MASCOT_CHARACTERS: readonly AuraMascotCharacter[] = [
	"wolf",
	"tiger",
	"owl",
	"bot",
	"cat",
	"ghost",
	"orb",
];

/** Ordered list of all 9 reactive moods. */
export const AURA_MASCOT_MOODS: readonly AuraMascotMood[] = [
	"idle",
	"happy",
	"celebrate",
	"thinking",
	"talking",
	"shy",
	"peek",
	"error",
	"sleeping",
];
