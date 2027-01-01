import { useMemo, useRef } from "react";
import { cn } from "./palettes.js";
import { AuraTextStyles } from "./styles.js";
import type { NumberReelProps } from "./types.js";
import { useInView } from "./use-in-view.js";

const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"] as const;

/** Shared GPU-composited vertical 0–9 digit strip (reused by `<CountdownReel />`). */
export function DigitStrip({
	digit,
	durationMs = 500,
}: {
	readonly digit: number;
	readonly durationMs?: number;
}) {
	return (
		<span
			aria-hidden="true"
			className="relative inline-block h-[1em] overflow-hidden align-baseline leading-none"
		>
			<span
				className="flex flex-col transition-transform ease-out will-change-transform"
				style={{
					transitionDuration: `${durationMs}ms`,
					transform: `translateY(-${digit * 10}%)`,
				}}
			>
				{DIGITS.map((d) => (
					<span className="h-[1em] leading-none" key={d}>
						{d}
					</span>
				))}
			</span>
		</span>
	);
}

/** Zero-jitter rolling odometer counter supporting USD, EUR & `en-IN` ₹ Lakhs/Crores. */
export function NumberReel({
	value,
	from = 0,
	animateOnView = false,
	locale = "en-US",
	formatOptions,
	prefix = "",
	suffix = "",
	durationMs = 500,
	className,
	...rest
}: NumberReelProps) {
	const ref = useRef<HTMLSpanElement | null>(null);
	const inView = useInView(ref, animateOnView, true);
	const activeValue = animateOnView && !inView ? from : value;

	const formatted = useMemo(() => {
		const num = new Intl.NumberFormat(locale, formatOptions).format(
			activeValue,
		);
		return `${prefix}${num}${suffix}`;
	}, [activeValue, formatOptions, locale, prefix, suffix]);

	const tokens = useMemo(() => {
		const chars = Array.from(formatted);
		return chars.map((ch, pos) => {
			const code = ch.charCodeAt(0) - 48;
			const isDigit = code >= 0 && code <= 9;
			return {
				id: isDigit ? `d-${chars.length - pos}` : `c-${pos}-${ch}`,
				ch,
				code,
				isDigit,
			};
		});
	}, [formatted]);

	return (
		<span
			{...rest}
			className={cn("inline-flex items-baseline tabular-nums", className)}
			data-tw-at="number"
			ref={ref}
		>
			<AuraTextStyles />
			<span className="sr-only">{formatted}</span>
			<span aria-hidden="true" className="inline-flex items-baseline">
				{tokens.map((tok) =>
					tok.isDigit ? (
						<DigitStrip digit={tok.code} durationMs={durationMs} key={tok.id} />
					) : (
						<span key={tok.id}>{tok.ch}</span>
					),
				)}
			</span>
		</span>
	);
}
