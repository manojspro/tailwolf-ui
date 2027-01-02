import type { ReactNode } from "react";
import { cn } from "./palettes.js";

function IconShell({
	children,
	className,
}: {
	readonly children: ReactNode;
	readonly className?: string | undefined;
}) {
	return (
		<svg
			aria-hidden="true"
			className={cn("h-4 w-4 shrink-0", className)}
			fill="none"
			focusable="false"
			stroke="currentColor"
			strokeLinecap="round"
			strokeLinejoin="round"
			strokeWidth="1.75"
			viewBox="0 0 16 16"
		>
			{children}
		</svg>
	);
}

export function CalendarIcon({
	className,
}: {
	readonly className?: string | undefined;
}) {
	return (
		<IconShell className={className}>
			<rect height="11" rx="2" width="12" x="2" y="3" />
			<path d="M5 1.75V4M11 1.75V4M2 6.5H14" />
		</IconShell>
	);
}

export function ClockIcon({
	className,
}: {
	readonly className?: string | undefined;
}) {
	return (
		<IconShell className={className}>
			<circle cx="8" cy="8" r="5.75" />
			<path d="M8 4.75V8L10.25 9.5" />
		</IconShell>
	);
}

export function ChevronLeftIcon({
	className,
}: {
	readonly className?: string | undefined;
}) {
	return (
		<IconShell className={className}>
			<path d="M10 3.5L5.5 8L10 12.5" />
		</IconShell>
	);
}

export function ChevronRightIcon({
	className,
}: {
	readonly className?: string | undefined;
}) {
	return (
		<IconShell className={className}>
			<path d="M6 3.5L10.5 8L6 12.5" />
		</IconShell>
	);
}

export function ClearIcon({
	className,
}: {
	readonly className?: string | undefined;
}) {
	return (
		<IconShell className={className}>
			<path d="M4.5 4.5L11.5 11.5M11.5 4.5L4.5 11.5" />
		</IconShell>
	);
}
