import { useEffect, useRef, useState } from "react";
import { AURA_TEXT_PALETTES, cn } from "./palettes.js";
import { AuraTextStyles } from "./styles.js";
import type { WordFlipProps } from "./types.js";
import { useInView } from "./use-in-view.js";

/** Smooth 3D rotating hero word switcher with zero horizontal layout jump. */
export function WordFlip({
	words,
	intervalMs = 2600,
	durationMs = 420,
	palette,
	pauseOffscreen = true,
	paused = false,
	className,
	style,
	...rest
}: WordFlipProps) {
	const ref = useRef<HTMLSpanElement | null>(null);
	const inView = useInView(ref, pauseOffscreen, false);
	const isPaused = paused || (pauseOffscreen && !inView);
	const [index, setIndex] = useState(0);

	useEffect(() => {
		if (isPaused || words.length <= 1) return;
		const id = setInterval(() => {
			setIndex((prev) => (prev + 1) % words.length);
		}, intervalMs);
		return () => clearInterval(id);
	}, [intervalMs, isPaused, words.length]);

	const activeWord = words[index % Math.max(words.length, 1)] ?? "";
	const tint = palette ? AURA_TEXT_PALETTES[palette].primary : undefined;

	return (
		<span
			{...rest}
			className={cn("inline-grid align-baseline", className)}
			data-tw-at="flip"
			data-tw-paused={isPaused ? "true" : "false"}
			ref={ref}
			style={{ color: tint, ...style }}
		>
			<AuraTextStyles />
			{words.map((word) => (
				<span
					aria-hidden="true"
					className="invisible col-start-1 row-start-1 select-none"
					key={word}
				>
					{word}
				</span>
			))}
			<span
				className="col-start-1 row-start-1 inline-block"
				key={`${index}-${activeWord}`}
				style={{
					animation: `tw-at-blur-in ${durationMs}ms cubic-bezier(0.22,1,0.36,1) both`,
				}}
			>
				{activeWord}
			</span>
		</span>
	);
}
