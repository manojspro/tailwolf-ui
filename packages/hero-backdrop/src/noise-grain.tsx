import { useId } from "react";
import { cn } from "./palettes.js";
import type { NoiseGrainProps } from "./types.js";

/**
 * Pure-SVG `feTurbulence` tactile film-grain overlay that eliminates dark-mode
 * gradient banding with zero image assets or runtime JS.
 */
export function NoiseGrain({
	opacity = 0.05,
	className,
	style,
	...rest
}: NoiseGrainProps) {
	const filterId = useId();

	return (
		<div
			{...rest}
			aria-hidden="true"
			className={cn(
				"pointer-events-none absolute inset-0 select-none overflow-hidden",
				className,
			)}
			data-tw-hb="grain"
			style={{ opacity, ...style }}
		>
			<svg aria-hidden="true" className="h-full w-full">
				<filter id={filterId}>
					<feTurbulence
						baseFrequency="0.8"
						numOctaves="3"
						stitchTiles="stitch"
						type="fractalNoise"
					/>
				</filter>
				<rect filter={`url(#${filterId})`} height="100%" width="100%" />
			</svg>
		</div>
	);
}
