import {
	AURA_CARD_PALETTES,
	AURA_INTENSITY,
	AURA_SPEED,
	cn,
} from "./palettes.js";
import { AuraCardStyles } from "./styles.js";
import type { BorderBeamProps } from "./types.js";

/**
 * Standalone traveling conic-gradient border beam overlay.
 * Drop inside ANY `relative overflow-hidden rounded-*` card or container.
 */
export function BorderBeam({
	palette = "cyan",
	intensity = "medium",
	speed = "normal",
	borderWidth = 1.5,
	injectStyles = true,
	className,
	style,
	...rest
}: BorderBeamProps) {
	const colors = AURA_CARD_PALETTES[palette];
	const opacity = AURA_INTENSITY[intensity];
	const duration = (6 * AURA_SPEED[speed]).toFixed(2);

	return (
		<>
			{injectStyles && <AuraCardStyles />}
			<div
				{...rest}
				aria-hidden="true"
				className={cn(
					"pointer-events-none absolute inset-0 select-none rounded-[inherit]",
					className,
				)}
				data-tw-aura="beam"
				style={{
					padding: `${borderWidth}px`,
					opacity,
					background: `conic-gradient(from var(--tw-beam-angle, 0deg), transparent 0deg, transparent 265deg, ${colors.primary} 315deg, ${colors.accent} 345deg, transparent 360deg)`,
					WebkitMask:
						"linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
					WebkitMaskComposite: "xor",
					maskComposite: "exclude",
					animation: `tw-aura-beam ${duration}s linear infinite`,
					...style,
				}}
			/>
		</>
	);
}
