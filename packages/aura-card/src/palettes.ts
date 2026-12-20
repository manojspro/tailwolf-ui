import type {
	AuraCardIntensity,
	AuraCardPalette,
	AuraCardPaletteConfig,
	AuraCardPreset,
	AuraCardSpeed,
} from "./types.js";

/** Joins truthy class names into a single string. */
export function cn(
	...parts: ReadonlyArray<string | false | null | undefined>
): string {
	return parts.filter(Boolean).join(" ");
}

/** 12 built-in palettes (100% parity with `@tailwolf-ui/hero-backdrop`). */
export const AURA_CARD_PALETTES: Readonly<
	Record<AuraCardPalette, AuraCardPaletteConfig>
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

export const AURA_INTENSITY: Readonly<Record<AuraCardIntensity, number>> = {
	subtle: 0.45,
	medium: 0.75,
	vivid: 1,
};

export const AURA_SPEED: Readonly<Record<AuraCardSpeed, number>> = {
	slow: 1.6,
	normal: 1,
	fast: 0.55,
};

export interface AuraPresetFlags {
	readonly spotlight: boolean;
	readonly borderBeam: boolean;
	readonly tilt: boolean;
	readonly foil: boolean;
	readonly glass: boolean;
	readonly glowPulse: boolean;
	readonly lift: boolean;
}

export const AURA_CARD_PRESETS: Readonly<
	Record<AuraCardPreset, AuraPresetFlags>
> = {
	spotlight: {
		spotlight: true,
		borderBeam: false,
		tilt: false,
		foil: false,
		glass: false,
		glowPulse: false,
		lift: false,
	},
	beam: {
		spotlight: true,
		borderBeam: true,
		tilt: false,
		foil: false,
		glass: false,
		glowPulse: false,
		lift: false,
	},
	"tilt-foil": {
		spotlight: false,
		borderBeam: false,
		tilt: true,
		foil: true,
		glass: false,
		glowPulse: false,
		lift: false,
	},
	"glass-beam": {
		spotlight: true,
		borderBeam: true,
		tilt: false,
		foil: false,
		glass: true,
		glowPulse: false,
		lift: false,
	},
	"neon-aura": {
		spotlight: true,
		borderBeam: false,
		tilt: false,
		foil: false,
		glass: false,
		glowPulse: true,
		lift: false,
	},
	bento: {
		spotlight: true,
		borderBeam: false,
		tilt: false,
		foil: false,
		glass: false,
		glowPulse: false,
		lift: true,
	},
};
