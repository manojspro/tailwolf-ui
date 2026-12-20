import { forwardRef, type PointerEvent, useRef } from "react";
import { BorderBeam } from "./border-beam.js";
import {
	AURA_CARD_PALETTES,
	AURA_CARD_PRESETS,
	AURA_INTENSITY,
	AURA_SPEED,
	cn,
} from "./palettes.js";
import { AuraCardStyles } from "./styles.js";
import type { AuraCardProps } from "./types.js";
import { usePauseOffscreen } from "./use-pause-offscreen.js";
import { usePointerAura } from "./use-pointer-aura.js";

/**
 * Zero-dependency, pure-GPU React + Tailwind interactive card with Spotlight,
 * Border Beam, 3D Tilt + Glare, Holographic Foil, Glassmorphism & Neon Glow Pulse.
 */
export const AuraCard = forwardRef<HTMLDivElement, AuraCardProps>(
	function AuraCard(
		{
			as = "div",
			preset = "spotlight",
			palette = "cyan",
			intensity = "medium",
			speed = "normal",
			spotlight,
			spotlightSize = 320,
			borderBeam,
			tilt,
			maxTilt = 8,
			glare = true,
			foil,
			glass,
			glowPulse,
			pauseOffscreen = true,
			paused = false,
			className,
			contentClassName,
			style,
			onPointerMove: userPointerMove,
			onPointerLeave: userPointerLeave,
			children,
			...rest
		},
		forwardedRef,
	) {
		const defaults = AURA_CARD_PRESETS[preset];
		const useSpotlight = spotlight ?? defaults.spotlight;
		const useBeam = borderBeam ?? defaults.borderBeam;
		const useTilt = tilt ?? defaults.tilt;
		const useFoil = foil ?? defaults.foil;
		const useGlass = glass ?? defaults.glass;
		const usePulse = glowPulse ?? defaults.glowPulse;
		const needsPointer = useSpotlight || useTilt || useFoil;
		const needsObserver = pauseOffscreen && (useBeam || usePulse);

		const localRef = useRef<HTMLDivElement | null>(null);
		const isOffscreen = usePauseOffscreen(localRef, needsObserver);
		const isPaused = paused || isOffscreen;

		const { onPointerMove, onPointerLeave } = usePointerAura(localRef, {
			enabled: needsPointer,
			tilt: useTilt,
			maxTilt,
		});

		const colors = AURA_CARD_PALETTES[palette];
		const alpha = AURA_INTENSITY[intensity];
		const pulseDuration = (4.5 * AURA_SPEED[speed]).toFixed(2);

		const setRefs = (node: HTMLDivElement | null) => {
			localRef.current = node;
			if (typeof forwardedRef === "function") {
				forwardedRef(node);
			} else if (forwardedRef) {
				forwardedRef.current = node;
			}
		};

		const handleMove = (e: PointerEvent<HTMLDivElement>) => {
			onPointerMove(e);
			userPointerMove?.(e);
		};

		const handleLeave = (e: PointerEvent<HTMLDivElement>) => {
			onPointerLeave();
			userPointerLeave?.(e);
		};

		const Tag = as;

		return (
			<Tag
				{...rest}
				className={cn(
					"relative isolate overflow-hidden rounded-2xl border transition-transform duration-200 ease-out",
					useGlass
						? "border-white/20 bg-white/65 shadow-[inset_0_1px_0_rgba(255,255,255,0.4)] backdrop-blur-md dark:border-white/15 dark:bg-slate-900/50 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]"
						: "border-slate-200/90 bg-white dark:border-white/10 dark:bg-slate-950/90",
					defaults.lift && "hover:-translate-y-0.5",
					className,
				)}
				data-tw-aura="card"
				data-tw-palette={palette}
				data-tw-paused={isPaused ? "true" : "false"}
				onPointerLeave={handleLeave}
				onPointerMove={handleMove}
				ref={setRefs}
				style={{
					transform: useTilt
						? "perspective(900px) rotateX(var(--tw-rx, 0deg)) rotateY(var(--tw-ry, 0deg))"
						: undefined,
					...style,
				}}
			>
				<AuraCardStyles />

				{usePulse && (
					<div
						aria-hidden="true"
						className="pointer-events-none absolute -inset-4 -z-10 select-none rounded-[inherit] blur-2xl"
						data-tw-aura="pulse"
						style={{
							background: `radial-gradient(circle at 50% 50%, ${colors.primary}44, ${colors.secondary}22 55%, transparent 75%)`,
							animation: `tw-aura-pulse ${pulseDuration}s ease-in-out infinite`,
						}}
					/>
				)}

				{useSpotlight && (
					<div
						aria-hidden="true"
						className="pointer-events-none absolute inset-0 select-none rounded-[inherit] transition-opacity duration-200"
						data-tw-aura="spotlight"
						style={{
							opacity: `calc(var(--tw-active, 0) * ${alpha})`,
							background: `radial-gradient(${spotlightSize}px circle at var(--tw-x, 50%) var(--tw-y, 50%), ${colors.primary}30, ${colors.secondary}12 45%, transparent 72%)`,
						}}
					/>
				)}

				{useFoil && (
					<div
						aria-hidden="true"
						className="pointer-events-none absolute inset-0 select-none rounded-[inherit] mix-blend-color-dodge transition-opacity duration-200"
						data-tw-aura="foil"
						style={{
							opacity: `calc(var(--tw-active, 0) * ${(alpha * 0.55).toFixed(2)})`,
							background: `linear-gradient(125deg, transparent 15%, ${colors.primary}88 32%, #f472b688 48%, #facc1588 62%, ${colors.accent}88 76%, transparent 90%)`,
							backgroundSize: "220% 220%",
							backgroundPosition: "var(--tw-px, 50%) var(--tw-py, 50%)",
						}}
					/>
				)}

				{useTilt && glare && (
					<div
						aria-hidden="true"
						className="pointer-events-none absolute inset-0 select-none rounded-[inherit] transition-opacity duration-200"
						data-tw-aura="glare"
						style={{
							opacity: `calc(var(--tw-active, 0) * ${(alpha * 0.28).toFixed(2)})`,
							background:
								"radial-gradient(240px circle at var(--tw-x, 50%) var(--tw-y, 50%), rgba(255,255,255,0.65), transparent 65%)",
						}}
					/>
				)}

				{useBeam && (
					<BorderBeam
						injectStyles={false}
						intensity={intensity}
						palette={palette}
						speed={speed}
					/>
				)}

				<div className={cn("relative z-10", contentClassName)}>{children}</div>
			</Tag>
		);
	},
);
