import type { ReactNode } from "react";

function Icon({
	children,
	size = "h-4 w-4",
	fill = "none",
}: {
	readonly children: ReactNode;
	readonly size?: string;
	readonly fill?: string;
}) {
	return (
		<svg
			aria-hidden="true"
			className={`${size} shrink-0`}
			fill={fill}
			stroke="currentColor"
			strokeLinecap="round"
			strokeLinejoin="round"
			strokeWidth="2"
			viewBox="0 0 24 24"
		>
			{children}
		</svg>
	);
}

export function SendIcon() {
	return (
		<Icon>
			<path d="M12 19V5" />
			<path d="m5 12 7-7 7 7" />
		</Icon>
	);
}

export function StopIcon() {
	return (
		<Icon fill="currentColor" size="h-3.5 w-3.5">
			<rect height="12" rx="2" width="12" x="6" y="6" />
		</Icon>
	);
}

export function PaperclipIcon() {
	return (
		<Icon>
			<path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48" />
		</Icon>
	);
}

export function CloseIcon() {
	return (
		<Icon size="h-3 w-3">
			<path d="M18 6 6 18" />
			<path d="m6 6 12 12" />
		</Icon>
	);
}

export function FileIcon() {
	return (
		<Icon size="h-3.5 w-3.5">
			<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
			<path d="M14 2v6h6" />
		</Icon>
	);
}
