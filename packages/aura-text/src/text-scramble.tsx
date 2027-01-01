import { useCallback, useEffect, useRef, useState } from "react";
import { cn, createPrng } from "./palettes.js";
import type { TextScrambleProps } from "./types.js";
import { useInView } from "./use-in-view.js";

const DEFAULT_CHARSET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%&*";

/** Deterministic, SSR-safe glyph decoder for headlines and cyber badges. */
export function TextScramble({
	text,
	as = "span",
	trigger = "inView",
	durationMs = 650,
	seed = 42,
	charset = DEFAULT_CHARSET,
	className,
	onPointerEnter,
	...rest
}: TextScrambleProps) {
	const ref = useRef<HTMLElement | null>(null);
	const inView = useInView(ref, trigger === "inView", true);
	const [display, setDisplay] = useState(text);
	const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

	const runScramble = useCallback(() => {
		if (timerRef.current) clearInterval(timerRef.current);
		const rand = createPrng(seed);
		const totalSteps = Math.max(6, Math.round(durationMs / 35));
		let step = 0;

		timerRef.current = setInterval(() => {
			step += 1;
			const revealed = Math.floor((step / totalSteps) * text.length);
			if (step >= totalSteps) {
				if (timerRef.current) clearInterval(timerRef.current);
				timerRef.current = null;
				setDisplay(text);
				return;
			}
			let next = "";
			for (let i = 0; i < text.length; i += 1) {
				const ch = text[i] ?? "";
				if (i < revealed || ch === " ") {
					next += ch;
				} else {
					const idx = Math.floor(rand() * charset.length);
					next += charset[idx] ?? ch;
				}
			}
			setDisplay(next);
		}, 35);
	}, [charset, durationMs, seed, text]);

	useEffect(() => {
		setDisplay(text);
		if (trigger === "mount" || (trigger === "inView" && inView)) {
			runScramble();
		}
		return () => {
			if (timerRef.current) clearInterval(timerRef.current);
		};
	}, [inView, runScramble, text, trigger]);

	const Tag = as;

	return (
		<Tag
			{...rest}
			className={cn("relative inline-block", className)}
			data-tw-at="scramble"
			onPointerEnter={(e) => {
				if (trigger === "hover") runScramble();
				onPointerEnter?.(e as never);
			}}
			ref={ref as never}
		>
			<span className="sr-only">{text}</span>
			<span aria-hidden="true">{display}</span>
		</Tag>
	);
}
