import type { ReactNode } from "react";

function Icon({
	children,
	strokeWidth = 1.8,
}: {
	readonly children: ReactNode;
	readonly strokeWidth?: number;
}) {
	return (
		<svg
			aria-hidden="true"
			className="h-3.5 w-3.5 shrink-0"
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

export function CopyIcon() {
	return (
		<Icon>
			<rect height="13" rx="2" width="13" x="9" y="9" />
			<path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
		</Icon>
	);
}

export function CheckIcon() {
	return (
		<Icon strokeWidth={2.2}>
			<path d="M20 6 9 17l-5-5" />
		</Icon>
	);
}
