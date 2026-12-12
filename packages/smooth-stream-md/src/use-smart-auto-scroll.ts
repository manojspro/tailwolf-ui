import { useCallback, useEffect, useRef, useState } from "react";
import type {
	UseSmartAutoScrollOptions,
	UseSmartAutoScrollResult,
} from "./types.js";

/**
 * SSR-safe hook for streaming chat containers.
 * Follows incoming streaming text downward while pinned near the bottom, and
 * immediately pauses auto-scrolling the moment the user scrolls up manually.
 */
export function useSmartAutoScroll<T extends HTMLElement = HTMLDivElement>(
	options?: UseSmartAutoScrollOptions,
): UseSmartAutoScrollResult<T> {
	const trigger = options?.trigger;
	const enabled = options?.enabled ?? true;
	const thresholdPx = options?.thresholdPx ?? 48;

	const containerRef = useRef<T | null>(null);
	const pinnedRef = useRef(true);
	const [isAtBottom, setIsAtBottom] = useState(true);

	useEffect(() => {
		const el = containerRef.current;
		if (el === null) {
			return;
		}

		const handleScroll = (): void => {
			const distanceFromBottom =
				el.scrollHeight - el.scrollTop - el.clientHeight;
			const atBottom = distanceFromBottom <= thresholdPx;
			pinnedRef.current = atBottom;
			setIsAtBottom(atBottom);
		};

		el.addEventListener("scroll", handleScroll, { passive: true });
		return () => {
			el.removeEventListener("scroll", handleScroll);
		};
	}, [thresholdPx]);

	useEffect(() => {
		if (!enabled || !pinnedRef.current) {
			return;
		}
		const el = containerRef.current;
		if (el === null) {
			return;
		}
		// Touch trigger so React executes this effect whenever stream content updates
		void trigger;
		el.scrollTop = el.scrollHeight;
	}, [enabled, trigger]);

	const scrollToBottom = useCallback((behavior: ScrollBehavior = "smooth") => {
		const el = containerRef.current;
		pinnedRef.current = true;
		setIsAtBottom(true);
		if (el === null) {
			return;
		}
		if (typeof el.scrollTo === "function") {
			el.scrollTo({ top: el.scrollHeight, behavior });
		} else {
			el.scrollTop = el.scrollHeight;
		}
	}, []);

	return {
		containerRef,
		isAtBottom,
		scrollToBottom,
	};
}
