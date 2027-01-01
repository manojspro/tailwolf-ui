import type { HTMLAttributes, ReactNode } from "react";

/** 12 built-in color palettes (100% parity with `hero-backdrop` & `aura-card`). */
export type AuraTextPalette =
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

/** Animation playback speed. */
export type AuraTextSpeed = "slow" | "normal" | "fast";

/** Semantic text container tags. */
export type AuraTextTag = "h1" | "h2" | "h3" | "h4" | "p" | "span" | "div";

/** Color stops for a single palette. */
export interface AuraTextPaletteConfig {
	readonly primary: string;
	readonly secondary: string;
	readonly accent: string;
}

/** Injectable clock for deterministic `<CountdownReel />` testing. */
export interface CountdownClock {
	readonly now: () => number;
}

/** Props for `<BlurReveal />`. */
export interface BlurRevealProps
	extends Omit<HTMLAttributes<HTMLElement>, "children"> {
	/** Text to animate. */
	readonly text: string;
	/** Semantic tag. Defaults to `"p"`. */
	readonly as?: AuraTextTag;
	/** Split granularity. Defaults to `"word"`. */
	readonly splitBy?: "word" | "char" | "line";
	/** Trigger when scrolled into view. Defaults to `true`. */
	readonly inView?: boolean;
	/** Animate only once when entering view. Defaults to `true`. */
	readonly once?: boolean;
	/** Delay between segments in ms. Defaults to `45`. */
	readonly staggerMs?: number;
	/** Reveal duration per segment in ms. Defaults to `450`. */
	readonly durationMs?: number;
}

/** Props for `<WordFlip />`. */
export interface WordFlipProps
	extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
	/** Words to cycle through. */
	readonly words: readonly string[];
	/** Interval between swaps in ms. Defaults to `2600`. */
	readonly intervalMs?: number;
	/** Transition duration in ms. Defaults to `420`. */
	readonly durationMs?: number;
	/** Optional accent palette tint. */
	readonly palette?: AuraTextPalette;
	/** Auto-pause when scrolled off-screen. Defaults to `true`. */
	readonly pauseOffscreen?: boolean;
	/** Manual pause override. Defaults to `false`. */
	readonly paused?: boolean;
}

/** Props for `<TextScramble />`. */
export interface TextScrambleProps
	extends Omit<HTMLAttributes<HTMLElement>, "children"> {
	/** Target decoded text. */
	readonly text: string;
	/** Semantic tag. Defaults to `"span"`. */
	readonly as?: AuraTextTag;
	/** When to trigger decoding. Defaults to `"inView"`. */
	readonly trigger?: "mount" | "inView" | "hover";
	/** Decode duration in ms. Defaults to `650`. */
	readonly durationMs?: number;
	/** Deterministic PRNG seed. Defaults to `42`. */
	readonly seed?: number;
	/** Glyph pool used while scrambling. */
	readonly charset?: string;
}

/** Props for `<TypeCycle />`. */
export interface TypeCycleProps
	extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
	/** Phrases to type and delete. */
	readonly phrases: readonly string[];
	/** Typing speed per char in ms. Defaults to `55`. */
	readonly typeSpeedMs?: number;
	/** Deleting speed per char in ms. Defaults to `32`. */
	readonly deleteSpeedMs?: number;
	/** Pause after typing a full phrase in ms. Defaults to `1500`. */
	readonly pauseMs?: number;
	/** Loop continuously. Defaults to `true`. */
	readonly loop?: boolean;
	/** Show blinking caret. Defaults to `true`. */
	readonly showCursor?: boolean;
	/** Caret accent palette. Defaults to `"cyan"`. */
	readonly palette?: AuraTextPalette;
	/** Auto-pause when scrolled off-screen. Defaults to `true`. */
	readonly pauseOffscreen?: boolean;
	/** Manual pause override. Defaults to `false`. */
	readonly paused?: boolean;
}

/** Props for `<ShimmerText />`. */
export interface ShimmerTextProps extends HTMLAttributes<HTMLElement> {
	/** Semantic tag. Defaults to `"span"`. */
	readonly as?: AuraTextTag;
	/** Shimmer highlight palette. Defaults to `"cyan"`. */
	readonly palette?: AuraTextPalette;
	/** Wave speed. Defaults to `"normal"`. */
	readonly speed?: AuraTextSpeed;
	/** Auto-pause when scrolled off-screen. Defaults to `true`. */
	readonly pauseOffscreen?: boolean;
	/** Manual pause override. Defaults to `false`. */
	readonly paused?: boolean;
}

/** Props for `<NumberReel />`. */
export interface NumberReelProps
	extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
	/** Numeric value to display. */
	readonly value: number;
	/** Starting value when `animateOnView` is true. Defaults to `0`. */
	readonly from?: number;
	/** Animate from `from` to `value` on scroll into view. Defaults to `false`. */
	readonly animateOnView?: boolean;
	/** `Intl.NumberFormat` locale (e.g. `"en-US"`, `"en-IN"`). Defaults to `"en-US"`. */
	readonly locale?: string;
	/** `Intl.NumberFormat` options (currency, notation, decimals). */
	readonly formatOptions?: Intl.NumberFormatOptions;
	/** Optional prefix before the formatted number. */
	readonly prefix?: string;
	/** Optional suffix after the formatted number. */
	readonly suffix?: string;
	/** Roll transition duration in ms. Defaults to `500`. */
	readonly durationMs?: number;
}

/** Props for `<CountdownReel />`. */
export interface CountdownReelProps
	extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
	/** Target future date/timestamp (ms, ISO string, or `Date`). */
	readonly targetDate?: Date | number | string;
	/** Fixed countdown duration in seconds (ideal for OTP/quiz/demos). */
	readonly durationSeconds?: number;
	/** Seconds remaining at which urgent alarm red triggers. Defaults to `30`. */
	readonly urgentThresholdSeconds?: number;
	/** Enable subtle alarm pulse in urgent zone. Defaults to `true`. */
	readonly urgentPulse?: boolean;
	/** Normal-state accent palette. Defaults to `"cyan"`. */
	readonly palette?: AuraTextPalette;
	/** Custom class applied during urgent alarm state. */
	readonly urgentClassName?: string;
	/** Force showing days (`DD`). Auto-shown when days > 0. */
	readonly showDays?: boolean;
	/** Force showing hours (`HH`). Auto-shown when hours > 0 or days shown. */
	readonly showHours?: boolean;
	/** Separator style: `"colon"` (`00:29`) or `"labels"` (`00m 29s`). Defaults to `"colon"`. */
	readonly format?: "colon" | "labels";
	/** Content rendered once countdown hits `00:00`. */
	readonly completedContent?: ReactNode;
	/** Fired once when crossing into the urgent threshold. */
	readonly onUrgent?: () => unknown;
	/** Fired once when hitting `00:00`. */
	readonly onComplete?: () => unknown;
	/** Manual pause override. Defaults to `false`. */
	readonly paused?: boolean;
	/** Injectable clock for deterministic tests. */
	readonly clock?: CountdownClock;
}
