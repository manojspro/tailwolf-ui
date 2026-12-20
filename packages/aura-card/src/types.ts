import type { HTMLAttributes, ReactNode } from "react";

/** 12 built-in color palettes (100% parity with `@tailwolf-ui/hero-backdrop`). */
export type AuraCardPalette =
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
export type AuraCardIntensity = "subtle" | "medium" | "vivid";

/** Animation playback speed. */
export type AuraCardSpeed = "slow" | "normal" | "fast";

/** Quick preset combinations for `<AuraCard preset="..." />`. */
export type AuraCardPreset =
	| "spotlight"
	| "beam"
	| "tilt-foil"
	| "glass-beam"
	| "neon-aura"
	| "bento";

/** Color stops for a single palette. */
export interface AuraCardPaletteConfig {
	readonly primary: string;
	readonly secondary: string;
	readonly accent: string;
}

/** Props for the standalone `<BorderBeam />` overlay (works inside ANY `relative overflow-hidden` card). */
export interface BorderBeamProps extends HTMLAttributes<HTMLDivElement> {
	/** Color palette. Defaults to `"cyan"`. */
	readonly palette?: AuraCardPalette;
	/** Beam intensity. Defaults to `"medium"`. */
	readonly intensity?: AuraCardIntensity;
	/** Orbit speed. Defaults to `"normal"`. */
	readonly speed?: AuraCardSpeed;
	/** Border stroke width in pixels. Defaults to `1.5`. */
	readonly borderWidth?: number;
	/** Inject shared keyframes automatically when rendered standalone. Defaults to `true`. */
	readonly injectStyles?: boolean;
}

/** Public props for `<AuraCard />`. */
export interface AuraCardProps extends HTMLAttributes<HTMLDivElement> {
	/** Semantic container tag. Defaults to `"div"`. */
	readonly as?: "div" | "article" | "section";
	/** Quick preset (individual boolean flags override preset defaults). Defaults to `"spotlight"`. */
	readonly preset?: AuraCardPreset;
	/** Color palette. Defaults to `"cyan"`. */
	readonly palette?: AuraCardPalette;
	/** Glow/effect intensity. Defaults to `"medium"`. */
	readonly intensity?: AuraCardIntensity;
	/** Border beam / pulse speed. Defaults to `"normal"`. */
	readonly speed?: AuraCardSpeed;
	/** Cursor-tracking radial spotlight. */
	readonly spotlight?: boolean;
	/** Spotlight radius in pixels. Defaults to `320`. */
	readonly spotlightSize?: number;
	/** Traveling conic-gradient border beam. */
	readonly borderBeam?: boolean;
	/** 3D perspective tilt on hover (auto-disabled on touch & reduced motion). */
	readonly tilt?: boolean;
	/** Max tilt angle in degrees. Defaults to `8`. */
	readonly maxTilt?: number;
	/** Glossy specular glare sweep when `tilt` is active. Defaults to `true`. */
	readonly glare?: boolean;
	/** Collectible iridescent holographic foil shimmer. */
	readonly foil?: boolean;
	/** Frosted glassmorphism surface (ideal over `<HeroBackdrop />`). */
	readonly glass?: boolean;
	/** Ambient breathing neon outer halo. */
	readonly glowPulse?: boolean;
	/** Auto-pause animations when scrolled off-screen. Defaults to `true`. */
	readonly pauseOffscreen?: boolean;
	/** Manual pause override. Defaults to `false`. */
	readonly paused?: boolean;
	/** Class names for the `relative z-10` inner content wrapper. */
	readonly contentClassName?: string;
}

/** Public props for `<FlipCard />`. */
export interface FlipCardProps
	extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
	/** Front face content. */
	readonly front: ReactNode;
	/** Back face content. */
	readonly back: ReactNode;
	/** Controlled flipped state. */
	readonly flipped?: boolean;
	/** Initial uncontrolled flipped state. Defaults to `false`. */
	readonly defaultFlipped?: boolean;
	/** Fired whenever the flipped state changes. */
	readonly onFlipChange?: (flipped: boolean) => unknown;
	/** Interaction trigger. Defaults to `"click"` (touch & keyboard safe). */
	readonly trigger?: "click" | "hover" | "manual";
	/** Flip axis. Defaults to `"horizontal"`. */
	readonly direction?: "horizontal" | "vertical";
	/** Transition duration in milliseconds. Defaults to `550`. */
	readonly durationMs?: number;
	/** Color palette for optional glass/border beam accents. Defaults to `"cyan"`. */
	readonly palette?: AuraCardPalette;
	/** Apply frosted glassmorphism to both faces. Defaults to `false`. */
	readonly glass?: boolean;
	/** Add a traveling `<BorderBeam />` to both faces. Defaults to `false`. */
	readonly borderBeam?: boolean;
	/** Accessible label when showing front face. */
	readonly frontLabel?: string;
	/** Accessible label when showing back face. */
	readonly backLabel?: string;
	/** Extra class names for the front face. */
	readonly frontClassName?: string;
	/** Extra class names for the back face. */
	readonly backClassName?: string;
}
