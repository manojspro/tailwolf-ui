import { useResolvedLayerConfig } from "./context.js";
import {
	cn,
	HERO_BACKDROP_PALETTES,
	INTENSITY_OPACITY,
	SPEED_MULTIPLIER,
} from "./palettes.js";
import { HeroBackdropStyles } from "./styles.js";
import type { MeshGradientProps } from "./types.js";

export function MeshGradient({
	palette,
	intensity,
	speed,
	className,
	style,
	...rest
}: MeshGradientProps) {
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
			data-tw-hb="mesh"
			style={{ opacity, ...style }}
		>
			{!cfg.insideStage && <HeroBackdropStyles />}
			<div
				className="absolute -top-24 -left-24 h-80 w-80 rounded-full blur-3xl will-change-transform"
				style={{
					background: `radial-gradient(circle, ${colors.primary}88 0%, transparent 70%)`,
					animation: `tw-mesh ${12 * mult}s ease-in-out infinite`,
				}}
			/>
			<div
				className="absolute -right-24 top-1/4 h-96 w-96 rounded-full blur-3xl will-change-transform"
				style={{
					background: `radial-gradient(circle, ${colors.secondary}77 0%, transparent 70%)`,
					animation: `tw-mesh ${16 * mult}s ease-in-out -3s infinite reverse`,
				}}
			/>
			<div
				className="absolute -bottom-24 left-1/3 h-80 w-80 rounded-full blur-3xl will-change-transform"
				style={{
					background: `radial-gradient(circle, ${colors.accent}66 0%, transparent 70%)`,
					animation: `tw-mesh ${14 * mult}s ease-in-out -6s infinite`,
				}}
			/>
		</div>
	);
}
