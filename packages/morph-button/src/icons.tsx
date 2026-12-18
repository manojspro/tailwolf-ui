import type { ReactNode } from "react";

function Icon({
	children,
	className,
	strokeWidth = 2,
}: {
	readonly children: ReactNode;
	readonly className?: string;
	readonly strokeWidth?: number;
}) {
	return (
		<svg
			aria-hidden="true"
			className={className ?? "h-4 w-4 shrink-0"}
			fill="none"
			stroke="currentColor"
			strokeLinecap="round"
			strokeLinejoin="round"
			strokeWidth={strokeWidth}
			viewBox="0 0 24 24"
		>
			{children}
		</svg>
	);
}

export function SpinnerIcon() {
	return (
		<Icon className="h-4 w-4 shrink-0 animate-spin motion-reduce:animate-none">
			<path d="M21 12a9 9 0 1 1-6.219-8.56" />
		</Icon>
	);
}

export function CheckIcon() {
	return (
		<Icon strokeWidth={2.4}>
			<path d="M20 6 9 17l-5-5" />
		</Icon>
	);
}

export function ErrorIcon() {
	return (
		<Icon strokeWidth={2.2}>
			<path d="M18 6 6 18M6 6l12 12" />
		</Icon>
	);
}

export function CopyIcon() {
	return (
		<Icon strokeWidth={1.8}>
			<rect height="13" rx="2" width="13" x="9" y="9" />
			<path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
		</Icon>
	);
}

export function UndoIcon() {
	return (
		<Icon strokeWidth={2}>
			<path d="M3 7v6h6" />
			<path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13" />
		</Icon>
	);
}
