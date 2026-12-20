import { useResolvedLayerConfig } from "./context.js";
import { cn, HERO_BACKDROP_PALETTES, INTENSITY_OPACITY } from "./palettes.js";
import { HeroBackdropStyles } from "./styles.js";
import type { LampGlowProps } from "./types.js";

export function LampGlow({
	palette,
	intensity,
	speed,
	position = "top",
	className,
	style,
	...rest
}: LampGlowProps) {
	const cfg = useResolvedLayerConfig({ palette, intensity, speed });
	const colors = HERO_BACKDROP_PALETTES[cfg.palette];
	const opacity = INTENSITY_OPACITY[cfg.intensity];
	const isBottom = position === "bottom";

	return (
		<div
			{...rest}
			aria-hidden="true"
			className={cn(
				"pointer-events-none absolute inset-0 select-none overflow-hidden",
				className,
			)}
			data-tw-hb="lamp"
			style={{ opacity, ...style }}
		>
			{!cfg.insideStage && <HeroBackdropStyles />}
			<div
				className={cn(
					"absolute left-1/2 h-72 w-[38rem] max-w-[120%] -translate-x-1/2 blur-3xl",
					isBottom ? "-bottom-28" : "-top-28",
				)}
				style={{
					background: `radial-gradient(ellipse at center, ${colors.primary} 0%, ${colors.secondary}55 40%, transparent 72%)`,
				}}
			/>
			<div
				className={cn(
					"absolute left-1/2 h-px w-2/3 max-w-xl -translate-x-1/2",
					isBottom ? "bottom-0" : "top-0",
				)}
				style={{
					background: `linear-gradient(90deg, transparent, ${colors.primary}, ${colors.accent}, transparent)`,
					boxShadow: `0 0 24px 2px ${colors.primary}`,
				}}
			/>
		</div>
	);
}
