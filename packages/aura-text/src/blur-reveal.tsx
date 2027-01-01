import { useMemo, useRef } from "react";
import { cn } from "./palettes.js";
import { AuraTextStyles } from "./styles.js";
import type { BlurRevealProps } from "./types.js";
import { useInView } from "./use-in-view.js";

/** SEO & screen-reader safe blur-to-focus staggered text reveal. */
export function BlurReveal({
	text,
	as = "p",
	splitBy = "word",
	inView: observeView = true,
	once = true,
	staggerMs = 45,
	durationMs = 450,
	className,
	...rest
}: BlurRevealProps) {
	const ref = useRef<HTMLElement | null>(null);
	const visible = useInView(ref, observeView, once);

	const segments = useMemo(() => {
		const raw =
			splitBy === "char"
				? Array.from(text)
				: splitBy === "line"
					? text.split("\n")
					: text.split(/(\s+)/);
		let offset = 0;
		return raw.map((part, order) => {
			const id = `${splitBy}-${offset}-${part.length}`;
			offset += part.length + 1;
			return { id, part, order, isSpace: /^\s+$/.test(part) };
		});
	}, [splitBy, text]);

	const Tag = as;

	return (
		<Tag
			{...rest}
			className={cn("relative", className)}
			data-tw-at="blur"
			data-tw-visible={visible ? "true" : "false"}
			ref={ref as never}
		>
			<AuraTextStyles />
			<span className="sr-only">{text}</span>
			<span aria-hidden="true">
				{segments.map((seg) =>
					seg.isSpace ? (
						<span key={seg.id}>{seg.part}</span>
					) : (
						<span
							className={cn(
								splitBy === "line" ? "block" : "inline-block",
								"will-change-[transform,opacity,filter]",
							)}
							key={seg.id}
							style={
								visible
									? {
											animation: `tw-at-blur-in ${durationMs}ms cubic-bezier(0.22,1,0.36,1) both`,
											animationDelay: `${seg.order * staggerMs}ms`,
										}
									: { opacity: 0 }
							}
						>
							{seg.part}
						</span>
					),
				)}
			</span>
		</Tag>
	);
}
