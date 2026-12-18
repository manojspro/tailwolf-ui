import type { ButtonHTMLAttributes, MouseEvent, ReactNode } from "react";

/** Lifecylce atates supported by `<MorphButton>`. */
export type MorphButtonStatus =
	| "idle"
	| "loading"
	| "success"
	| "error"
	| "undo";

/**Built in visual variant names. */
export type MorphButtonVariant =
	| "solid"
	| "outline"
	| "ghost"
	| "soft"
	| "glow"
	| "danger";

/** Built-in button size tokens. */
export type MorphButtonSize = "xs" | "sm" | "md" | "lg";
/** Static Tailwind utility map for a single visual variant. */
export interface MorphButtonVariantConfig {
	readonly name: string;
	readonly base: string;
	readonly success: string;
	readonly error: string;
	readonly undo: string;
	readonly progressBar: string;
}
/** Optional granular Tailwind class overrides per slot. */
export interface MorphButtonClassNames {
	readonly root?: string;
	readonly icon?: string;
	readonly label?: string;
	readonly progressBar?: string;
}
/** Optional custom icon overrides per button state. */
export interface MorphButtonIcons {
	readonly idle?: ReactNode;
	readonly loading?: ReactNode;
	readonly success?: ReactNode;
	readonly error?: ReactNode;
	readonly undo?: ReactNode;
	readonly copy?: ReactNode;
}
/** Context passed to dynamic label render functions. */
export interface MorphButtonLabelContext {
	readonly remainingSeconds: number;
}

/** Static ReactNode or dynamic render function for a status label. */
export type MorphButtonLabel =
	| ReactNode
	| ((ctx: MorphButtonLabelContext) => ReactNode);

/** Optional label overrides per status. */
export type MorphButtonLabels = Partial<
	Record<MorphButtonStatus, MorphButtonLabel>
>;

/** Public props for `<MorphButton/>`. */
export interface MorphButtonProps
	extends Omit<
		ButtonHTMLAttributes<HTMLButtonElement>,
		"onClick" | "onError" | "onCopy"
	> {
	/** Controlled status override. Leave undefined for smart auto-managed mode. */
	readonly status?: MorphButtonStatus;
	/** Called when the button transitions between states in uncontrolled mode. */
	readonly onStatusChange?: (status: MorphButtonStatus) => void;
	/** Built-in visual variant. Defaults to `"solid"`. */
	readonly variant?: MorphButtonVariant;
	/** Tree-shakeable single variant preset (overrides `variant`). */
	readonly variantPreset?: MorphButtonVariantConfig;
	/** Button size. Defaults to `"md"`. */
	readonly size?: MorphButtonSize;
	/** Click handler. Returning a Promise automatically runs `loading -> success/error -> idle`. */
	readonly onClick?: (event: MouseEvent<HTMLButtonElement>) => unknown;
	/** Milliseconds to show `success` or `error` before resetting to `idle`. Defaults to `2000`. */
	readonly resetDelayMs?: number;
	/** Enables 5-second Undo Rescue mode when > 0 (e.g. `5000`). */
	readonly undoDurationMs?: number;
	/** Fired when the Undo countdown finishes without being cancelled (supports async). */
	readonly onCommit?: () => unknown;
	/** Fired when the user clicks during the Undo countdown to cancel. */
	readonly onUndo?: () => void;
	/** Whether to invoke `onCommit` if unmounted mid-countdown. Defaults to `false`. */
	readonly commitOnUnmount?: boolean;
	/** Enables 1-prop Copy-to-Clipboard mode. */
	readonly copyText?: string | (() => string);
	/** Fired after `copyText` is successfully copied. */
	readonly onCopy?: (text: string) => void;
	/** Fired when an async `onClick`, async `onCommit`, or clipboard write fails. */
	readonly onError?: (error: unknown) => void;
	/** Custom labels per state (supports `({ remainingSeconds }) => ReactNode` for `undo`). */
	readonly labels?: MorphButtonLabels;
	/** Custom icons per state. */
	readonly icons?: MorphButtonIcons;
	/** Granular slot class overrides. */
	readonly classNames?: MorphButtonClassNames;
}
