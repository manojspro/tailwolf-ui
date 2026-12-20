import { useMemo } from "react";
import { useResolvedLayerConfig } from "./context.js";
import {
	cn,
	createSeededRandom,
	HERO_BACKDROP_PALETTES,
	INTENSITY_OPACITY,
	SPEED_MULTIPLIER,
} from "./palettes.js";
import { HeroBackdropStyles } from "./styles.js";
import type { ShootingStarsProps } from "./types.js";

export function ShootingStars({
	palette,
	intensity,
	speed,
	seed = 42,
	starCount = 36,
	meteorCount = 5,
	className,
	style,
	...rest
}: ShootingStarsProps) {
	const cfg = useResolvedLayerConfig({ palette, intensity, speed });
	const colors = HERO_BACKDROP_PALETTES[cfg.palette];
	const opacity = INTENSITY_OPACITY[cfg.intensity];
	const mult = SPEED_MULTIPLIER[cfg.speed];

	const { stars, meteors } = useMemo(() => {
		const rand = createSeededRandom(seed);
		const safeStars = Math.max(0, Math.min(120, starCount));
		const safeMeteors = Math.max(0, Math.min(16, meteorCount));

		const nextStars = Array.from({ length: safeStars }, (_, i) => ({
			id: i,
			x: (rand() * 100).toFixed(2),
			y: (rand() * 100).toFixed(2),
			size: (1 + rand() * 1.8).toFixed(1),
			alpha: (0.25 + rand() * 0.65).toFixed(2),
		}));

		const nextMeteors = Array.from({ length: safeMeteors }, (_, i) => ({
			id: i,
			left: (25 + rand() * 75).toFixed(1),
			top: (-5 + rand() * 45).toFixed(1),
			delay: (rand() * 7).toFixed(2),
			duration: (2.6 + rand() * 2.8).toFixed(2),
		}));

		return { stars: nextStars, meteors: nextMeteors };
	}, [seed, starCount, meteorCount]);

	return (
		<div
			{...rest}
			aria-hidden="true"
			className={cn(
				"pointer-events-none absolute inset-0 select-none overflow-hidden",
				className,
			)}
			data-tw-hb="stars"
			style={{ opacity, ...style }}
		>
			{!cfg.insideStage && <HeroBackdropStyles />}
			{stars.map((s) => (
				<span
					className="absolute rounded-full"
					key={s.id}
					style={{
						left: `${s.x}%`,
						top: `${s.y}%`,
						width: `${s.size}px`,
						height: `${s.size}px`,
						opacity: s.alpha,
						backgroundColor: colors.accent,
					}}
				/>
			))}
			{meteors.map((m) => (
				<span
					className="absolute h-px w-24 rounded-full will-change-transform"
					key={m.id}
					style={{
						left: `${m.left}%`,
						top: `${m.top}%`,
						background: `linear-gradient(90deg, ${colors.primary}, transparent)`,
						boxShadow: `0 0 8px ${colors.primary}`,
						animation: `tw-meteor ${Number(m.duration) * mult}s linear ${m.delay}s infinite`,
					}}
				/>
			))}
		</div>
	);
}
