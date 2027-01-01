import { useEffect, useRef, useState } from "react";
import { AURA_TEXT_PALETTES, cn } from "./palettes.js";
import { AuraTextStyles } from "./styles.js";
import type { TypeCycleProps } from "./types.js";
import { useInView } from "./use-in-view.js";

/** Smooth multi-phrase typewriter loop with off-screen pause & blinking caret. */
export function TypeCycle({
	phrases,
	typeSpeedMs = 55,
	deleteSpeedMs = 32,
	pauseMs = 1500,
	loop = true,
	showCursor = true,
	palette = "cyan",
	pauseOffscreen = true,
	paused = false,
	className,
	...rest
}: TypeCycleProps) {
	const ref = useRef<HTMLSpanElement | null>(null);
	const inView = useInView(ref, pauseOffscreen, false);
	const isPaused = paused || (pauseOffscreen && !inView);

	const [phraseIdx, setPhraseIdx] = useState(0);
	const [charCount, setCharCount] = useState(() => phrases[0]?.length ?? 0);
	const [deleting, setDeleting] = useState(false);

	const current = phrases[phraseIdx % Math.max(phrases.length, 1)] ?? "";

	useEffect(() => {
		if (isPaused || phrases.length === 0) return;

		let delay = deleting ? deleteSpeedMs : typeSpeedMs;
		if (!deleting && charCount === current.length) {
			if (!loop && phraseIdx >= phrases.length - 1) return;
			delay = pauseMs;
		}

		const id = setTimeout(() => {
			if (!deleting) {
				if (charCount < current.length) {
					setCharCount((c) => c + 1);
				} else {
					setDeleting(true);
				}
			} else if (charCount > 0) {
				setCharCount((c) => c - 1);
			} else {
				setDeleting(false);
				setPhraseIdx((i) => (i + 1) % phrases.length);
			}
		}, delay);

		return () => clearTimeout(id);
	}, [
		charCount,
		current.length,
		deleteSpeedMs,
		deleting,
		isPaused,
		loop,
		pauseMs,
		phraseIdx,
		phrases.length,
		typeSpeedMs,
	]);

	const visibleText = current.slice(0, charCount);
	const caretColor = AURA_TEXT_PALETTES[palette].primary;

	return (
		<span
			{...rest}
			className={cn("inline-flex items-baseline", className)}
			data-tw-at="type"
			data-tw-paused={isPaused ? "true" : "false"}
			ref={ref}
		>
			<AuraTextStyles />
			<span className="sr-only">{current}</span>
			<span aria-hidden="true">{visibleText}</span>
			{showCursor && (
				<span
					aria-hidden="true"
					className="ml-0.5 inline-block h-[1em] w-[2px] translate-y-[0.12em] rounded-full"
					style={{
						backgroundColor: caretColor,
						animation: "tw-at-caret 1s step-end infinite",
					}}
				/>
			)}
		</span>
	);
}
