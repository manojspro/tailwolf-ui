import type { HTMLAttributes, ReactNode } from "react";

/** 7 original, trademark-safe TailWolf geometric mascot characters. */
export type AuraMascotCharacter =
	| "wolf"
	| "tiger"
	| "owl"
	| "bot"
	| "cat"
	| "ghost"
	| "orb";

/** 9 reactive emotional and interactive states. */
export type AuraMascotMood =
	| "idle"
	| "happy"
	| "celebrate"
	| "thinking"
	| "talking"
	| "shy"
	| "peek"
	| "error"
	| "sleeping";

/** 12 built-in TailWolf palettes (100% parity with Members #5–#8). */
export type AuraMascotPalette =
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

/** 5 responsive size presets (`48px` to `200px`). */
export type AuraMascotSize = "xs" | "sm" | "md" | "lg" | "xl";

/** Speech bubble placement relative to the mascot. */
export type AuraMascotSpeechPlacement = "top" | "left" | "right";

/** Optional fixed viewport corner companion placement. */
export type AuraMascotFloating = "none" | "bottom-right" | "bottom-left";

/** Normalized gaze target in `[-1, 1]` on both axes. */
export interface AuraMascotLookAt {
	/** Horizontal gaze from `-1` (left) to `1` (right). */
	readonly x: number;
	/** Vertical gaze from `-1` (up) to `1` (down). */
	readonly y: number;
}

/** Color stops for a single mascot palette. */
export interface AuraMascotPaletteConfig {
	readonly primary: string;
	readonly secondary: string;
	readonly accent: string;
}

/** Props for `<AuraMascot />`. */
export interface AuraMascotProps
	extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
	/** Character silhouette to render. Defaults to `"wolf"`. */
	readonly character?: AuraMascotCharacter;
	/** Active emotional/interactive mood. Defaults to `"idle"`. */
	readonly mood?: AuraMascotMood;
	/** Color palette (12 TailWolf palettes). Defaults to `"cyan"`. */
	readonly palette?: AuraMascotPalette;
	/** Size preset (`xs` 48px, `sm` 72px, `md` 112px, `lg` 152px, `xl` 200px). Defaults to `"md"`. */
	readonly size?: AuraMascotSize;
	/** Enable zero-re-render cursor eye-tracking. Defaults to `true`. */
	readonly followCursor?: boolean;
	/** Manual normalized gaze override (`x`, `y` in `[-1, 1]`). */
	readonly lookAt?: AuraMascotLookAt;
	/** Optional speech bubble content (string or JSX). */
	readonly speech?: ReactNode;
	/** Speech bubble position. Defaults to `"top"`. */
	readonly speechPlacement?: AuraMascotSpeechPlacement;
	/** Controls speech bubble visibility when `speech` is provided. Defaults to `true`. */
	readonly showSpeech?: boolean;
	/** Wrap the mascot in an accessible `<button type="button">` that hops on click/poke. Defaults to `false`. */
	readonly interactive?: boolean;
	/** Callback invoked when the user pokes/clicks an interactive mascot. */
	readonly onPoke?: () => unknown;
	/** Accessible label for the interactive mascot button. */
	readonly ariaLabel?: string;
	/** Pin mascot as a floating corner companion. Defaults to `"none"`. */
	readonly floating?: AuraMascotFloating;
	/** Show an accessible dismiss (`×`) button when floating. Defaults to `false`. */
	readonly dismissible?: boolean;
	/** Callback invoked when the dismiss button is clicked. */
	readonly onDismiss?: () => unknown;
	/** Pause CSS animations automatically when scrolled off-screen. Defaults to `true`. */
	readonly pauseOffscreen?: boolean;
	/** Manual animation pause override. Defaults to `false`. */
	readonly paused?: boolean;
}
