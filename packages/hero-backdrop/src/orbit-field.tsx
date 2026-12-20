import { useResolvedLayerConfig } from "./context.js";
import {
	cn,
	HERO_BACKDROP_PALETTES,
	INTENSITY_OPACITY,
	SPEED_MULTIPLIER,
} from "./palettes.js";
import { HeroBackdropStyles } from "./styles.js";
import type { OrbitFieldProps } from "./types.js";

export function OrbitField({
	palette,
	intensity,
	speed,
	ringCount = 3,
	items,
	className,
	style,
	...rest
}: OrbitFieldProps) {
	const cfg = useResolvedLayerConfig({ palette, intensity, speed });
	const colors = HERO_BACKDROP_PALETTES[cfg.palette];
	const opacity = INTENSITY_OPACITY[cfg.intensity];
	const mult = SPEED_MULTIPLIER[cfg.speed];
	const rings = Math.max(1, Math.min(5, ringCount));

	return (
		<div
			{...rest}
			aria-hidden="true"
			className={cn(
				"pointer-events-none absolute inset-0 flex select-none items-center justify-center overflow-hidden",
				className,
			)}
			data-tw-hb="orbit"
			style={{ opacity, ...style }}
		>
			{!cfg.insideStage && <HeroBackdropStyles />}
			{Array.from({ length: rings }, (_, idx) => {
				const size = 200 + idx * 120;
				const item = items?.[idx];
				return (
					<div
						className="absolute rounded-full border will-change-transform"
						key={size}
						style={{
							width: `${size}px`,
							height: `${size}px`,
							borderColor: `${colors.primary}33`,
							animation: `tw-orbit ${(16 + idx * 8) * mult}s linear infinite ${idx % 2 === 1 ? "reverse" : ""}`,
						}}
					>
						<span
							className="absolute -top-1.5 left-1/2 flex -translate-x-1/2 items-center justify-center"
							style={
								item
									? undefined
									: {
											width: "8px",
											height: "8px",
											borderRadius: "9999px",
											backgroundColor: colors.primary,
											boxShadow: `0 0 12px ${colors.primary}`,
										}
							}
						>
							{item}
						</span>
					</div>
				);
			})}
		</div>
	);
}
