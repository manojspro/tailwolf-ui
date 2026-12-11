import type { ReactElement } from "react";
import { cn } from "./themes.js";
import type {
	AiThoughtStatus,
	AiThoughtStepStatus,
	AiThoughtTheme,
} from "./types.js";

interface IconProps {
	readonly className?: string | undefined;
}

/** Smoothly rotating disclosure chevron. */
export function ChevronIcon({
	isOpen,
	className,
}: IconProps & { readonly isOpen: boolean }): ReactElement {
	return (
		<svg
			aria-hidden="true"
			focusable="false"
			viewBox="0 0 16 16"
			fill="none"
			className={cn(
				"h-3.5 w-3.5 shrink-0 transition-transform duration-200 motion-reduce:transition-none",
				isOpen && "rotate-90",
				className,
			)}
		>
			<path
				d="M6 3.5L10.5 8L6 12.5"
				stroke="currentColor"
				strokeWidth="1.6"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	);
}

/** Custom 4-point geometric sparkle (trademark-safe, zero icon-pack dependency). */
export function SparkleIcon({
	spinning,
	className,
}: IconProps & { readonly spinning?: boolean | undefined }): ReactElement {
	return (
		<svg
			aria-hidden="true"
			focusable="false"
			viewBox="0 0 16 16"
			fill="currentColor"
			className={cn(
				"h-4 w-4 shrink-0",
				spinning && "animate-pulse motion-reduce:animate-none",
				className,
			)}
		>
			<path d="M8 1.25L9.75 6.25L14.75 8L9.75 9.75L8 14.75L6.25 9.75L1.25 8L6.25 6.25L8 1.25Z" />
		</svg>
	);
}

/** Minimal spinning ring for active thinking or running tool calls. */
export function SpinnerIcon({ className }: IconProps): ReactElement {
	return (
		<svg
			aria-hidden="true"
			focusable="false"
			viewBox="0 0 16 16"
			fill="none"
			className={cn(
				"h-3.5 w-3.5 shrink-0 animate-spin motion-reduce:animate-none",
				className,
			)}
		>
			<circle
				cx="8"
				cy="8"
				r="5.5"
				stroke="currentColor"
				strokeOpacity="0.25"
				strokeWidth="1.75"
			/>
			<path
				d="M13.5 8A5.5 5.5 0 0 0 8 2.5"
				stroke="currentColor"
				strokeWidth="1.75"
				strokeLinecap="round"
			/>
		</svg>
	);
}

/** Crisp completion checkmark icon. */
export function CheckIcon({ className }: IconProps): ReactElement {
	return (
		<svg
			aria-hidden="true"
			focusable="false"
			viewBox="0 0 16 16"
			fill="none"
			className={cn("h-3.5 w-3.5 shrink-0", className)}
		>
			<path
				d="M3.5 8.5L6.5 11.5L12.5 4.75"
				stroke="currentColor"
				strokeWidth="1.75"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	);
}

/** Error / interrupted alert circle icon. */
export function AlertIcon({ className }: IconProps): ReactElement {
	return (
		<svg
			aria-hidden="true"
			focusable="false"
			viewBox="0 0 16 16"
			fill="none"
			className={cn("h-3.5 w-3.5 shrink-0", className)}
		>
			<circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.5" />
			<path
				d="M8 5V8.5M8 11H8.01"
				stroke="currentColor"
				strokeWidth="1.6"
				strokeLinecap="round"
			/>
		</svg>
	);
}

/** Selects the appropriate compact status glyph for the main trigger header. */
export function StatusIcon({
	status,
	theme,
	className,
}: IconProps & {
	readonly status: AiThoughtStatus;
	readonly theme: AiThoughtTheme | string;
}): ReactElement {
	if (status === "error") {
		return (
			<AlertIcon
				className={cn("text-rose-500 dark:text-rose-400", className)}
			/>
		);
	}
	if (theme === "gemini") {
		return (
			<SparkleIcon spinning={status === "thinking"} className={className} />
		);
	}
	if (status === "thinking") {
		return <SpinnerIcon className={className} />;
	}
	if (status === "done") {
		return <CheckIcon className={className} />;
	}
	return (
		<span
			aria-hidden="true"
			className={cn(
				"inline-block h-2 w-2 shrink-0 rounded-full bg-current opacity-50",
				className,
			)}
		/>
	);
}

/** Compact step-level status indicator for agent tool-call lists. */
export function StepStatusIcon({
	status,
}: {
	readonly status: AiThoughtStepStatus;
}): ReactElement {
	switch (status) {
		case "running":
			return <SpinnerIcon className="mt-0.5 text-sky-500 dark:text-sky-400" />;
		case "done":
			return (
				<CheckIcon className="mt-0.5 text-emerald-600 dark:text-emerald-400" />
			);
		case "error":
			return <AlertIcon className="mt-0.5 text-rose-500 dark:text-rose-400" />;
		case "pending":
			return (
				<span
					aria-hidden="true"
					className="mt-1.5 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400/70 dark:bg-slate-500"
				/>
			);
	}
}
