import { forwardRef, useCallback, useEffect, useRef, useState } from "react";
import { MascotSvg } from "./characters.js";
import { AURA_MASCOT_PALETTES, AURA_MASCOT_SIZES, cn } from "./palettes.js";
import { AuraMascotStyles } from "./styles.js";
import type { AuraMascotProps, AuraMascotSpeechPlacement } from "./types.js";
import { useEyeTracking } from "./use-eye-tracking.js";
import { usePauseOffscreen } from "./use-pause-offscreen.js";

const BUBBLE_POS: Readonly<Record<AuraMascotSpeechPlacement, string>> = {
	top: "bottom-full left-1/2 mb-2 -translate-x-1/2",
	left: "right-full top-1/2 mr-2 -translate-y-1/2",
	right: "left-full top-1/2 ml-2 -translate-y-1/2",
};

const FLOATING_POS = {
	none: "",
	"bottom-right": "fixed bottom-5 right-5 z-50",
	"bottom-left": "fixed bottom-5 left-5 z-50",
} as const;

/**
 * `<AuraMascot />` — Drop-in lightweight (`<6 KB`, `0` deps) pure-SVG
 * interactive animated mascot with 7 original characters, 9 moods,
 * zero-re-render cursor eye-tracking, password-peek, speech bubbles & floating mode.
 */
export const AuraMascot = forwardRef<HTMLDivElement, AuraMascotProps>(
	function AuraMascot(
		{
			character = "wolf",
			mood = "idle",
			palette = "cyan",
			size = "md",
			followCursor = true,
			lookAt,
			speech,
			speechPlacement = "top",
			showSpeech = true,
			interactive = false,
			onPoke,
			ariaLabel,
			floating = "none",
			dismissible = false,
			onDismiss,
			pauseOffscreen = true,
			paused = false,
			className,
			style,
			...rest
		},
		forwardedRef,
	) {
		const rootRef = useRef<HTMLDivElement | null>(null);
		const pokeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
		const [poked, setPoked] = useState(false);

		const setCombinedRef = useCallback(
			(node: HTMLDivElement | null) => {
				rootRef.current = node;
				if (typeof forwardedRef === "function") {
					forwardedRef(node);
				} else if (forwardedRef) {
					forwardedRef.current = node;
				}
			},
			[forwardedRef],
		);

		const offscreen = usePauseOffscreen(rootRef, pauseOffscreen && !paused);
		const isPaused = paused || offscreen;
		const eyesLocked =
			mood === "shy" || mood === "sleeping" || mood === "celebrate";

		useEyeTracking(rootRef, {
			followCursor,
			lookAt,
			locked: eyesLocked,
			paused: isPaused,
			thinking: mood === "thinking",
		});

		useEffect(() => {
			return () => {
				if (pokeTimerRef.current !== null) clearTimeout(pokeTimerRef.current);
			};
		}, []);

		const handlePoke = () => {
			setPoked(true);
			if (pokeTimerRef.current !== null) clearTimeout(pokeTimerRef.current);
			pokeTimerRef.current = setTimeout(() => setPoked(false), 750);
			onPoke?.();
		};

		const colors = AURA_MASCOT_PALETTES[palette];
		const px = AURA_MASCOT_SIZES[size];
		const bubbleVisible = showSpeech && speech !== undefined && speech !== null;

		const svgNode = (
			<MascotSvg
				character={character}
				colors={colors}
				mood={mood}
				poked={poked}
			/>
		);

		return (
			<div
				{...rest}
				className={cn(
					"relative inline-flex items-center justify-center",
					FLOATING_POS[floating],
					className,
				)}
				data-tw-am=""
				data-tw-character={character}
				data-tw-mood={mood}
				data-tw-palette={palette}
				data-tw-paused={isPaused ? "true" : "false"}
				data-tw-poked={poked ? "true" : "false"}
				ref={setCombinedRef}
				style={{ width: px, height: px, ...style }}
			>
				<AuraMascotStyles />

				{bubbleVisible ? (
					<div
						aria-live="polite"
						className={cn(
							"pointer-events-auto absolute z-10 w-max max-w-56 rounded-2xl border border-slate-200/90 bg-white/95 px-3 py-1.5 text-xs font-medium text-slate-800 shadow-lg backdrop-blur-sm dark:border-slate-700/90 dark:bg-slate-900/95 dark:text-slate-100",
							BUBBLE_POS[speechPlacement],
						)}
						data-tw-speech=""
					>
						{speech}
					</div>
				) : null}

				{interactive ? (
					<button
						aria-label={ariaLabel ?? `Interact with ${character} mascot`}
						className="h-full w-full cursor-pointer rounded-full border-0 bg-transparent p-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
						onClick={handlePoke}
						type="button"
					>
						{svgNode}
					</button>
				) : (
					svgNode
				)}

				{floating !== "none" && dismissible ? (
					<button
						aria-label="Dismiss mascot"
						className="absolute -top-1 -right-1 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-slate-300 bg-white text-slate-700 shadow-sm transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
						onClick={() => onDismiss?.()}
						type="button"
					>
						<svg
							aria-hidden="true"
							className="h-3.5 w-3.5"
							fill="none"
							stroke="currentColor"
							strokeLinecap="round"
							strokeWidth="2.2"
							viewBox="0 0 16 16"
						>
							<path d="M4 4l8 8M12 4l-8 8" />
						</svg>
					</button>
				) : null}
			</div>
		);
	},
);
