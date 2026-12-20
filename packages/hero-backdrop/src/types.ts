import type { HTMLAttributes, ReactNode } from "react";

/** 12 built-in color palettes for all `<HeroBackdrop />` layers. */
export type HeroBackdropPalette =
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
/** Visual intensity level. */
export type HeroBackdropIntensity = "subtle" | "medium" | "vivid";

/** Animation playback speed */
export type HeroBackdropSpeed = "slow" | "normal" | "fast";

/** Quick mutli-layer stage presets for `<HeroBackdrop preset="..." />`. */
export type HeroBackdropPreset =
	| "lamp-stars"
	| "aurora-grain"
	| "beams-mesh"
	| "orbit-glow"
	| "cyber-grid";

/** Color stop definition for a single palette. */
export interface HeroBackdropPaletteConfig {
	readonly primary: string;
	readonly secondary: string;
	readonly accent: string;
}

/** Shared props accepted by all 7 individual background layers. */
export interface HeroLayerBaseProps extends HTMLAttributes<HTMLDivElement> {
	/** Color palette (inherits from `<HeroBackdrop />` whem omitted). */
	readonly palette?: HeroBackdropPalette;
	/** Opacity / glow intensity (inherits from `<HeroBackdrop />` when omitted). */
	readonly intensity?: HeroBackdropIntensity;
	/** Animation speed (inherits from `<HeroBackdrop />` when omitted). */
	readonly speed?: HeroBackdropSpeed;
}

export interface FlowingBeamsProps extends HeroLayerBaseProps {
	/** Number of animated SVG light beams (1-8). Defaults to `4`. */
	readonly beamCount?: number;
}

export interface LampGlowProps extends HeroLayerBaseProps {
	/** Spotlight origin edge. Defaults to `"top"`. */
	readonly position?: "top" | "bottom";
}

export interface AuroraBackdropProps extends HeroLayerBaseProps {}

export interface ShootingStarsProps extends HeroLayerBaseProps {
	/** Deterministic PRNG seed so SSR and client HTML match 100%. Default to `42`. */
	readonly seed?: number;
	/** Number of static background stars. Defaults to `36`. */
	readonly starCount?: number;
	/** Number of animated diagnol meteors. Defaults to `5`. */
	readonly meteorCount?: number;
}

export interface MeshGradientProps extends HeroLayerBaseProps {}

export interface OrbitFieldProps extends HeroLayerBaseProps {
	/** Number of concentric orbital rings (1-5). Defaults to `3`. */
	readonly ringCount?: number;
	/** Optional custom orbiting icons/badges placed along the rings. */
	readonly items?: readonly ReactNode[];
}

export interface NoiseGrainProps extends HTMLAttributes<HTMLDivElement> {
	/** Film-grain opacity (0–1). Defaults to `0.05`. */
	readonly opacity?: number;
}

export interface HeroBackdropProps extends HTMLAttributes<HTMLDivElement> {
	/** Quick multi-layer preset. Ignored if custom `backdrop` is provided. */
	readonly preset?: HeroBackdropPreset;
	/** Custom composed background layers (e.g. `<><LampGlow /><ShootingStars /></>`). */
	readonly backdrop?: ReactNode;
	/** Shared color palette inherited by child layers. Defaults to `"cyan"`. */
	readonly palette?: HeroBackdropPalette;
	/** Shared intensity inherited by child layers. Defaults to `"medium"`. */
	readonly intensity?: HeroBackdropIntensity;
	/** Shared speed inherited by child layers. Defaults to `"normal"`. */
	readonly speed?: HeroBackdropSpeed;
	/** Automatically pause all animations when scrolled off-screen. Defaults to `true`. */
	readonly pauseOffscreen?: boolean;
	/** Manual pause override (handy for toggles & playgrounds). */
	readonly paused?: boolean;
	/** Class overrides for the foreground `z-10` content wrapper. */
	readonly contentClassName?: string;
}
