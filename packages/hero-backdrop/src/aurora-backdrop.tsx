import { useResolvedLayerConfig } from "./context.js";
import {
	cn,
	HERO_BACKDROP_PALETTES,
	INTENSITY_OPACITY,
	SPEED_MULTIPLIER,
} from "./palettes.js";
import { HeroBackdropStyles } from "./styles.js";
import type { AuroraBackdropProps } from "./types.js";

export function AuroraBackdrop({
	palette,
	intensity,
	speed,
	className,
	style,
	...rest
}: AuroraBackdropProps) {
	const cfg = useResolvedLayerConfig({ palette, intensity, speed });
	const colors = HERO_BACKDROP_PALETTES[cfg.palette];
	const opacity = INTENSITY_OPACITY[cfg.intensity];
	const mult = SPEED_MULTIPLIER[cfg.speed];

	return (
		<div
			{...rest}
			aria-hidden="true"
			className={cn(
				"pointer-events-none absolute inset-0 select-none overflow-hidden",
				className,
			)}
			data-tw-hb="aurora"
			style={{
				opacity,
				maskImage:
					"radial-gradient(ellipse 85% 75% at 50% 45%, #000 45%, transparent 100%)",
				WebkitMaskImage:
					"radial-gradient(ellipse 85% 75% at 50% 45%, #000 45%, transparent 100%)",
				...style,
			}}
		>
			{!cfg.insideStage && <HeroBackdropStyles />}
			<div
				className="absolute -inset-x-1/4 -top-1/3 h-[130%] blur-3xl will-change-transform"
				style={{
					background: `linear-gradient(115deg, transparent 15%, ${colors.primary}66 38%, ${colors.secondary}55 55%, ${colors.accent}66 72%, transparent 88%)`,
					animation: `tw-aurora ${14 * mult}s ease-in-out infinite`,
				}}
			/>
			<div
				className="absolute -inset-x-1/4 -bottom-1/3 h-[110%] blur-3xl will-change-transform"
				style={{
					background: `linear-gradient(245deg, transparent 20%, ${colors.accent}44 45%, ${colors.primary}55 68%, transparent 88%)`,
					animation: `tw-aurora ${19 * mult}s ease-in-out -4s infinite reverse`,
				}}
			/>
		</div>
	);
}
