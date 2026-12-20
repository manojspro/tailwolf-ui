import {
	type PointerEvent,
	type RefObject,
	useCallback,
	useEffect,
	useRef,
} from "react";

export interface UsePointerAuraOptions {
	readonly enabled: boolean;
	readonly tilt: boolean;
	readonly maxTilt: number;
}

/**
 * Zero-re-render `rAF`-throttled pointer tracker updating CSS variables
 * (`--tw-x`, `--tw-y`, `--tw-px`, `--tw-py`, `--tw-rx`, `--tw-ry`, `--tw-active`)
 * directly on the card DOM node. Ignores coarse touch pointers and cleans up on unmount.
 */
export function usePointerAura(
	ref: RefObject<HTMLElement | null>,
	{ enabled, tilt, maxTilt }: UsePointerAuraOptions,
) {
	const rafRef = useRef<number | null>(null);
	const latestRef = useRef<{ x: number; y: number } | null>(null);

	useEffect(() => {
		return () => {
			if (
				rafRef.current !== null &&
				typeof cancelAnimationFrame === "function"
			) {
				cancelAnimationFrame(rafRef.current);
				rafRef.current = null;
			}
		};
	}, []);

	const onPointerMove = useCallback(
		(event: PointerEvent<HTMLElement>) => {
			if (!enabled || event.pointerType === "touch") return;
			latestRef.current = { x: event.clientX, y: event.clientY };

			if (rafRef.current !== null) return;

			const flush = () => {
				rafRef.current = null;
				const el = ref.current;
				const pos = latestRef.current;
				if (!el || !pos) return;

				const rect = el.getBoundingClientRect();
				if (rect.width <= 0 || rect.height <= 0) return;

				const x = pos.x - rect.left;
				const y = pos.y - rect.top;
				const px = Math.max(0, Math.min(100, (x / rect.width) * 100));
				const py = Math.max(0, Math.min(100, (y / rect.height) * 100));

				el.style.setProperty("--tw-x", `${x.toFixed(1)}px`);
				el.style.setProperty("--tw-y", `${y.toFixed(1)}px`);
				el.style.setProperty("--tw-px", `${px.toFixed(1)}%`);
				el.style.setProperty("--tw-py", `${py.toFixed(1)}%`);
				el.style.setProperty("--tw-active", "1");

				if (tilt) {
					const ry = ((px - 50) / 50) * maxTilt;
					const rx = -((py - 50) / 50) * maxTilt;
					el.style.setProperty("--tw-rx", `${rx.toFixed(2)}deg`);
					el.style.setProperty("--tw-ry", `${ry.toFixed(2)}deg`);
				}
			};

			if (typeof requestAnimationFrame === "function") {
				rafRef.current = requestAnimationFrame(flush);
			} else {
				flush();
			}
		},
		[enabled, maxTilt, ref, tilt],
	);

	const onPointerLeave = useCallback(() => {
		const el = ref.current;
		if (!el) return;
		el.style.setProperty("--tw-active", "0");
		el.style.setProperty("--tw-rx", "0deg");
		el.style.setProperty("--tw-ry", "0deg");
	}, [ref]);

	return { onPointerMove, onPointerLeave };
}
