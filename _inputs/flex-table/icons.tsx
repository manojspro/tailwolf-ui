import type { ReactNode } from "react";
import { cn } from "./palettes.js";
import type { FlexTableSortDirection } from "./types.js";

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
			className={cn("h-3.5 w-3.5 shrink-0", className)}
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

export function SearchIcon({
	className,
}: {
	readonly className?: string | undefined;
}) {
	return (
		<IconShell className={className}>
			<circle cx="7" cy="7" r="4.5" />
			<path d="M10.5 10.5L14 14" />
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

export function SortIcon({
	direction,
	className,
}: {
	readonly direction: FlexTableSortDirection | null;
	readonly className?: string | undefined;
}) {
	return (
		<IconShell className={cn("h-3.5 w-3.5", className)}>
			<path
				d="M5 6.25L8 3.25L11 6.25"
				opacity={direction === "desc" ? 0.3 : 1}
			/>
			<path
				d="M5 9.75L8 12.75L11 9.75"
				opacity={direction === "asc" ? 0.3 : 1}
			/>
		</IconShell>
	);
}

export function ChevronIcon({
	expanded,
	className,
}: {
	readonly expanded: boolean;
	readonly className?: string | undefined;
}) {
	return (
		<IconShell
			className={cn(
				"transition-transform duration-150",
				expanded && "rotate-90",
				className,
			)}
		>
			<path d="M6 3.5L10.5 8L6 12.5" />
		</IconShell>
	);
}

export function DownloadIcon({
	className,
}: {
	readonly className?: string | undefined;
}) {
	return (
		<IconShell className={className}>
			<path d="M8 2.5V10M5 7.25L8 10.25L11 7.25M3 13H13" />
		</IconShell>
	);
}

export function TableViewIcon({
	className,
}: {
	readonly className?: string | undefined;
}) {
	return (
		<IconShell className={className}>
			<rect height="11" rx="1.5" width="12" x="2" y="2.5" />
			<path d="M2 6.25H14M6.5 6.25V13.5" />
		</IconShell>
	);
}

export function CardsViewIcon({
	className,
}: {
	readonly className?: string | undefined;
}) {
	return (
		<IconShell className={className}>
			<rect height="4.5" rx="1" width="12" x="2" y="2.5" />
			<rect height="4.5" rx="1" width="12" x="2" y="9" />
		</IconShell>
	);
}
