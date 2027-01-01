import { type RefObject, useEffect } from "react";
import type { AuraMascotLookAt } from "./types.js";

const MAX_OFFSET_PX = 4;

function clamp(value: number, min: number, max: number): number {
	return Math.max(min, Math.min(max, value));
}

function setEyeVars(el: HTMLElement, x: number, y: number): void {
	el.style.setProperty("--tw-eye-x", `${x.toFixed(2)}px`);
	el.style.setProperty("--tw-eye-y", `${y.toFixed(2)}px`);
}

/**
 * Zero-re-render cursor eye-tracking powered by `rAF` + DOM CSS variables
 * (`--tw-eye-x`, `--tw-eye-y`). Ignores coarse touch pointers, respects
 * `prefers-reduced-motion`, and supports manual `lookAt` coordinates.
 */
export function useEyeTracking(
	ref: RefObject<HTMLElement | null>,
	options: {
		readonly followCursor: boolean;
		readonly lookAt: AuraMascotLookAt | undefined;
		readonly locked: boolean;
		readonly paused: boolean;
		readonly thinking: boolean;
	},
): void {
	const { followCursor, lookAt, locked, paused, thinking } = options;

	useEffect(() => {
		const el = ref.current;
		if (!el) return;

		if (locked || paused) {
			setEyeVars(el, 0, 0);
			return;
		}

		if (lookAt) {
			setEyeVars(
				el,
				clamp(lookAt.x, -1, 1) * MAX_OFFSET_PX,
				clamp(lookAt.y, -1, 1) * MAX_OFFSET_PX,
			);
			return;
		}

		if (thinking) {
			setEyeVars(el, 1.5, -2.5);
			return;
		}

		if (!followCursor || typeof window === "undefined") {
			setEyeVars(el, 0, 0);
			return;
		}

		const reducedMotion =
			typeof window.matchMedia === "function" &&
			window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		if (reducedMotion) {
			setEyeVars(el, 0, 0);
			return;
		}

		let frameId = 0;
		let pointerX = 0;
		let pointerY = 0;

		const flush = () => {
			frameId = 0;
			const rect = el.getBoundingClientRect();
			const cx = rect.left + rect.width / 2;
			const cy = rect.top + rect.height / 2;
			const dx = pointerX - cx;
			const dy = pointerY - cy;
			const dist = Math.hypot(dx, dy);
			if (dist < 1) {
				setEyeVars(el, 0, 0);
				return;
			}
			const scale = Math.min(1, dist / 180) * MAX_OFFSET_PX;
			setEyeVars(el, (dx / dist) * scale, (dy / dist) * scale);
		};

		const onPointerMove = (event: PointerEvent) => {
			if (event.pointerType === "touch") return;
			pointerX = event.clientX;
			pointerY = event.clientY;
			if (!frameId) {
				frameId = requestAnimationFrame(flush);
			}
		};

		window.addEventListener("pointermove", onPointerMove, { passive: true });
		return () => {
			window.removeEventListener("pointermove", onPointerMove);
			if (frameId) cancelAnimationFrame(frameId);
		};
	}, [followCursor, locked, lookAt, paused, ref, thinking]);
}
