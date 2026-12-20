import { forwardRef, useState } from "react";
import { BorderBeam } from "./border-beam.js";
import { cn } from "./palettes.js";
import { AuraCardStyles } from "./styles.js";
import type { FlipCardProps } from "./types.js";

/**
 * Accessible pure-CSS 3D flip card supporting click, hover, and native
 * keyboard (`Enter` / `Space`) toggling with automatic `aria-hidden` face management.
 */
export const FlipCard = forwardRef<HTMLDivElement, FlipCardProps>(
	function FlipCard(
		{
			front,
			back,
			flipped: controlledFlipped,
			defaultFlipped = false,
			onFlipChange,
			trigger = "click",
			direction = "horizontal",
			durationMs = 550,
			palette = "cyan",
			glass = false,
			borderBeam = false,
			frontLabel = "Flip card to see back",
			backLabel = "Flip card to see front",
			className,
			frontClassName,
			backClassName,
			style,
			...rest
		},
		ref,
	) {
		const isControlled = controlledFlipped !== undefined;
		const [internalFlipped, setInternalFlipped] = useState(defaultFlipped);
		const isFlipped = isControlled ? controlledFlipped : internalFlipped;

		const setFlipped = (next: boolean) => {
			if (!isControlled) setInternalFlipped(next);
			onFlipChange?.(next);
		};

		const toggle = () => setFlipped(!isFlipped);
		const rotateAxis = direction === "vertical" ? "rotateX" : "rotateY";

		const faceBase = cn(
			"absolute inset-0 overflow-hidden rounded-2xl border p-6",
			glass
				? "border-white/20 bg-white/65 backdrop-blur-md dark:border-white/15 dark:bg-slate-900/55"
				: "border-slate-200/90 bg-white dark:border-white/10 dark:bg-slate-950/90",
		);

		const faces = (
			<>
				<AuraCardStyles />
				<div
					className="relative h-full w-full transition-transform ease-out"
					style={{
						transformStyle: "preserve-3d",
						transitionDuration: `${durationMs}ms`,
						transform: isFlipped
							? `${rotateAxis}(180deg)`
							: `${rotateAxis}(0deg)`,
					}}
				>
					<div
						aria-hidden={isFlipped}
						className={cn(faceBase, frontClassName)}
						style={{ backfaceVisibility: "hidden" }}
					>
						{borderBeam && (
							<BorderBeam injectStyles={false} palette={palette} />
						)}
						<div className="relative z-10 h-full">{front}</div>
					</div>

					<div
						aria-hidden={!isFlipped}
						className={cn(faceBase, backClassName)}
						style={{
							backfaceVisibility: "hidden",
							transform: `${rotateAxis}(180deg)`,
						}}
					>
						{borderBeam && (
							<BorderBeam injectStyles={false} palette={palette} />
						)}
						<div className="relative z-10 h-full">{back}</div>
					</div>
				</div>
			</>
		);

		return (
			<div
				{...rest}
				className={cn("relative select-none rounded-2xl", className)}
				data-tw-aura="flip"
				data-tw-flipped={isFlipped ? "true" : "false"}
				ref={ref}
				style={{ perspective: "1200px", ...style }}
			>
				{trigger === "manual" ? (
					faces
				) : (
					<button
						aria-label={isFlipped ? backLabel : frontLabel}
						aria-pressed={isFlipped}
						className="block h-full w-full cursor-pointer rounded-[inherit] border-0 bg-transparent p-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70 focus-visible:ring-offset-2"
						onClick={toggle}
						onPointerEnter={(e) => {
							if (trigger === "hover" && e.pointerType !== "touch") {
								setFlipped(true);
							}
						}}
						onPointerLeave={(e) => {
							if (trigger === "hover" && e.pointerType !== "touch") {
								setFlipped(false);
							}
						}}
						type="button"
					>
						{faces}
					</button>
				)}
			</div>
		);
	},
);
