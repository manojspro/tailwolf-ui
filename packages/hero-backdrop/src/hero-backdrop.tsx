import { forwardRef, type ReactNode, useMemo, useRef } from "react";
import { AuroraBackdrop } from "./aurora-backdrop";
import { HeroBackdropContext } from "./context";
import { FlowingBeams } from "./flowing-beams";
import { LampGlow } from "./lamp-glow";
import { MeshGradient } from "./mesh-gradient";
import { NoiseGrain } from "./noise-grain";
import { OrbitField } from "./orbit-field";
import { cn } from "./palettes";
import { ShootingStars } from "./shooting-stars";
import { HeroBackdropStyles } from "./styles";
import type { HeroBackdropPreset, HeroBackdropProps } from "./types";
import { usePauseOffscreen } from "./use-pause-offscreen";

function renderPreset(preset: HeroBackdropPreset): ReactNode {
	switch (preset) {
		case "lamp-stars":
			return (
				<>
					<LampGlow />
					<ShootingStars />
					<NoiseGrain />
				</>
			);
		case "aurora-grain":
			return (
				<>
					<AuroraBackdrop />
					<NoiseGrain />{" "}
				</>
			);
		case "beams-mesh":
			return (
				<>
					<MeshGradient />
					<FlowingBeams />
					<NoiseGrain />
				</>
			);
		case "orbit-glow":
			return (
				<>
					<LampGlow />
					<OrbitField />
					<NoiseGrain />
				</>
			);
		case "cyber-grid":
			return (
				<>
					<MeshGradient />
					<FlowingBeams />
					<ShootingStars />
				</>
			);
	}
}
/**
 * Master stage wrapper for TailWolf UI's 7 pure-CSS hero background layers.
 * Automatically pauses animations when scrolled off-screen (`pauseOffscreen`).
 */

export const HeroBackdrop = forwardRef<HTMLDivElement, HeroBackdropProps>(
	function HeroBackdrop(
		{
			preset = "lamp-stars",
			backdrop,
			palette = "cyan",
			intensity = "medium",
			speed = "normal",
			pauseOffscreen = true,
			paused = false,
			className,
			contentClassName,
			children,
			...rest
		},
		forwardRef,
	) {
		const localRef = useRef<HTMLDivElement | null>(null);
		const isOffscreen = usePauseOffscreen(localRef, pauseOffscreen);
		const isPaused = paused || isOffscreen;

		const ctxValue = useMemo(
			() => ({ palette, intensity, speed, insideStage: true }),
			[palette, intensity, speed],
		);

		const setRefs = (node: HTMLDivElement | null) => {
			localRef.current = node;
			if (typeof forwardRef === "function") {
				forwardRef(node);
			} else if (forwardRef) {
				forwardRef.current = node;
			}
		};

		return (
			<HeroBackdropContext.Provider value={ctxValue}>
				<div
					{...rest}
					className={cn("relative isolated overflow-hidden", className)}
					data-tw-hb="stage"
					data-tw-palette={palette}
					data-tw-paused={isPaused ? "true" : "false"}
					ref={setRefs}
				>
					<HeroBackdropStyles />
					{backdrop ?? renderPreset(preset)}
					{children !== undefined && (
						<div className={cn("relative z-10", contentClassName)}>
							{children}
						</div>
					)}
				</div>
			</HeroBackdropContext.Provider>
		);
	},
);
