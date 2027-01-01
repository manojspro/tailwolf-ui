import { useRef } from "react";
import { AURA_TEXT_PALETTES, AURA_TEXT_SPEED, cn } from "./palettes.js";
import { AuraTextStyles } from "./styles.js";
import type { ShimmerTextProps } from "./types.js";
import { useInView } from "./use-in-view.js";

/** Pure-CSS metallic shimmer wave for AI badges and hero highlights. */
export function ShimmerText({
	as = "span",
	palette = "cyan",
	speed = "normal",
	pauseOffscreen = true,
	paused = false,
	className,
	style,
	children,
	...rest
}: ShimmerTextProps) {
	const ref = useRef<HTMLElement | null>(null);
	const inView = useInView(ref, pauseOffscreen, false);
	const isPaused = paused || (pauseOffscreen && !inView);
	const colors = AURA_TEXT_PALETTES[palette];
	const duration = (3 * AURA_TEXT_SPEED[speed]).toFixed(2);
	const Tag = as;

	return (
		<Tag
			{...rest}
			className={cn("inline-block bg-clip-text text-transparent", className)}
			data-tw-at="shimmer"
			data-tw-palette={palette}
			data-tw-paused={isPaused ? "true" : "false"}
			ref={ref as never}
			style={{
				backgroundImage: `linear-gradient(110deg, ${colors.secondary} 25%, #ffffff 48%, ${colors.primary} 62%, ${colors.accent} 85%)`,
				backgroundSize: "250% 100%",
				animation: `tw-at-shimmer ${duration}s linear infinite`,
				...style,
			}}
		>
			<AuraTextStyles />
			{children}
		</Tag>
	);
}
