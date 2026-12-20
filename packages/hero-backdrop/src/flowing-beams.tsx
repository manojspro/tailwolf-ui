import { useId } from "react";
import { useResolvedLayerConfig } from "./context.js";
import {
	cn,
	HERO_BACKDROP_PALETTES,
	INTENSITY_OPACITY,
	SPEED_MULTIPLIER,
} from "./palettes.js";

import { HeroBackdropStyles } from "./styles.js";
import type { FlowingBeamsProps } from "./types.js";

const BEAM_PATHS = [
	"M -50 120 Q 250 40 520 140 T 1050 90",
	"M -50 220 Q 300 320 600 180 T 1050 240",
	"M -50 60 Q 380 180 680 80 T 1050 150",
	"M -50 300 Q 260 200 560 310 T 1050 260",
	"M -50 170 Q 420 60 720 210 T 1050 120",
	"M -50 260 Q 220 350 580 240 T 1050 320",
	"M -50 90 Q 340 240 660 120 T 1050 190",
	"M -50 340 Q 320 260 640 350 T 1050 290",
] as const;

export function FlowingBeams({
	palette,
	intensity,
	speed,
	beamCount = 4,
	className,
	style,
	...rest
}: FlowingBeamsProps) {
	const cfg = useResolvedLayerConfig({ palette, intensity, speed });
	const colors = HERO_BACKDROP_PALETTES[cfg.palette];
	const opacity = INTENSITY_OPACITY[cfg.intensity];
	const mult = SPEED_MULTIPLIER[cfg.speed];
	const gradId = useId();
	const count = Math.max(1, Math.min(BEAM_PATHS.length, beamCount));

	return (
		<div
			{...rest}
			aria-hidden="true"
			className={cn(
				"pointer-events-none absolute inset-0 select-none oferflow-hidden",
				className,
			)}
			data-tw-hb="beams"
			style={{ opacity, ...style }}
		>
			{!cfg.insideStage && <HeroBackdropStyles />}
			<svg
				aria-hidden="true"
				className="h-full w-full"
				fill="none"
				preserveAspectRatio="none"
				viewBox="0 0 1000 400"
			>
				<defs>
					<linearGradient id={gradId} x1="0%" x2="100%" y1="0%" y2="0%">
						<stop offset="0%" stopColor={colors.primary} stopOpacity="0" />
						<stop offset="50%" stopColor={colors.secondary} stopOpacity="0.9" />
						<stop offset="100%" stopColor={colors.accent} stopOpacity="0" />
					</linearGradient>
				</defs>
				{BEAM_PATHS.slice(0, count).map((d, idx) => (
					<g key={d}>
						<path
							d={d}
							stroke={colors.primary}
							strokeOpacity="0.12"
							strokeWidth="1.2"
						/>
						<path
							d={d}
							pathLength={100}
							stroke={`url(#${gradId})`}
							strokeDasharray="24 76"
							strokeLinecap="round"
							strokeWidth="2.2"
							style={{
								animation: `tw-beam ${(5.5 + idx * 1.1) * mult}s linear ${idx * 0.9}s infinite`,
							}}
						/>
					</g>
				))}
			</svg>
		</div>
	);
}
