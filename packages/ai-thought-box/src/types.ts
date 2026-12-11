import type { ReactNode } from "react";

/** Lifecycle state of the AI reasoning process. */
export type AiThoughtStatus = "idle" | "thinking" | "done" | "error";

/** Built-in AI-inspired visual theme identifiers. */
export type AiThoughtTheme =
	| "minimal"
	| "deepseek"
	| "chatgpt"
	| "claude"
	| "gemini"
	| "perplexity";

/** Execution status of an individual agent tool-call or reasoning step. */
export type AiThoughtStepStatus = "pending" | "running" | "done" | "error";

/** Structured step item for agent tool-call and reasoning timelines. */
export interface AiThoughtStep {
	/** Unique stable identifier for React list keys. */
	readonly id: string;
	/** Primary short label (e.g. `"Searching documentation"`). */
	readonly label: string;
	/** Optional secondary detail line or reasoning snippet. */
	readonly detail?: string | undefined;
	/** Step execution state. Defaults to `"done"`. */
	readonly status?: AiThoughtStepStatus | undefined;
	/** Optional compact pill badge (e.g. `"Web"`, `"3 docs"`, `"120ms"`). */
	readonly badge?: string | undefined;
}

/** Granular Tailwind class overrides for internal slots. */
export interface AiThoughtBoxClassNames {
	readonly root?: string | undefined;
	readonly trigger?: string | undefined;
	readonly content?: string | undefined;
	readonly body?: string | undefined;
	readonly stepList?: string | undefined;
	readonly step?: string | undefined;
	readonly timer?: string | undefined;
}

/** Full slot class definition for a built-in or custom visual theme. */
export interface AiThoughtThemeConfig {
	readonly id: string;
	readonly root: string;
	readonly trigger: string;
	readonly title: string;
	readonly timer: string;
	readonly icon: string;
	readonly chevron: string;
	readonly content: string;
	readonly body: string;
	readonly stepList: string;
	readonly step: string;
	readonly stepBadge: string;
	readonly shimmerBar?: string | undefined;
}

/** Injectable clock interface for deterministic stopwatch testing. */
export interface AiThoughtTimerClock {
	readonly now: () => number;
}

/** Context passed to a custom `title` render function. */
export interface AiThoughtTitleContext {
	readonly status: AiThoughtStatus;
	readonly elapsedMs: number;
	readonly formattedDuration: string;
	readonly isOpen: boolean;
	readonly stepCount: number;
}

/** Props for the {@link AiThoughtBox} component. */
export interface AiThoughtBoxProps {
	/** Current AI reasoning state. Defaults to `"done"`. */
	readonly status?: AiThoughtStatus | undefined;
	/** Visual theme preset. Defaults to `"minimal"`. */
	readonly theme?: AiThoughtTheme | undefined;
	/**
	 * Optional explicit theme preset object. Overrides `theme` and lets bundlers
	 * tree-shake unused presets when you import a single theme directly.
	 */
	readonly themePreset?: AiThoughtThemeConfig | undefined;
	/**
	 * Custom header title text or dynamic builder function.
	 * Defaults to `"Thinking..."`, `"Thought for 4.2s"`, `"Reasoning interrupted"`, etc.
	 */
	readonly title?:
		| ReactNode
		| ((context: AiThoughtTitleContext) => ReactNode)
		| undefined;
	/** Controlled elapsed duration in milliseconds (disables internal stopwatch). */
	readonly durationMs?: number | undefined;
	/** Enable built-in live stopwatch while `status="thinking"`. Defaults to `true`. */
	readonly autoTimer?: boolean | undefined;
	/** Show or hide the duration readout. Defaults to `true`. */
	readonly showTimer?: boolean | undefined;
	/** Stopwatch tick interval in milliseconds. Defaults to `100`. */
	readonly timerIntervalMs?: number | undefined;
	/** Injectable clock for deterministic unit tests (defaults to `Date.now`). */
	readonly clock?: AiThoughtTimerClock | undefined;
	/** Optional structured list of agent tool-call steps. */
	readonly steps?: readonly AiThoughtStep[] | undefined;
	/** Free-form streaming reasoning text or custom JSX. */
	readonly children?: ReactNode | undefined;
	/** Initial open state for uncontrolled mode. Defaults to `false`. */
	readonly defaultOpen?: boolean | undefined;
	/** Controlled open state. */
	readonly open?: boolean | undefined;
	/** Callback fired whenever the open state changes. */
	readonly onOpenChange?: ((open: boolean) => void) | undefined;
	/** Automatically open when `status` enters `"thinking"`. Defaults to `false`. */
	readonly autoOpenOnThinking?: boolean | undefined;
	/** Automatically collapse when `status` transitions from `"thinking"` to `"done"`. Defaults to `false`. */
	readonly autoCollapseOnDone?: boolean | undefined;
	/** Optional delay in milliseconds before `autoCollapseOnDone` collapses the box. Defaults to `0`. */
	readonly autoCollapseDelayMs?: number | undefined;
	/**
	 * Unmount panel contents when collapsed to minimize DOM nodes for very long traces.
	 * Defaults to `false` (preserves smooth CSS Grid close animation).
	 */
	readonly unmountOnCollapse?: boolean | undefined;
	/** Accessible label override for the collapsible content region. */
	readonly ariaLabel?: string | undefined;
	/** Extra Tailwind classes appended to the root container. */
	readonly className?: string | undefined;
	/** Granular Tailwind class overrides for internal visual slots. */
	readonly classNames?: AiThoughtBoxClassNames | undefined;
	/** Optional HTML `id` prefix (falls back to SSR-safe React `useId()`). */
	readonly id?: string | undefined;
}
