import { type RefObject, useEffect, useState } from "react";

/**
 * SSR-safe `IntersectionObserver` hook that reports when the mascot
 * has scrolled out of the viewport so CSS animations pause at 0% GPU.
 */
export function usePauseOffscreen(
	ref: RefObject<HTMLElement | null>,
	enabled: boolean,
): boolean {
	const [offscreen, setOffscreen] = useState(false);

	useEffect(() => {
		if (!enabled) {
			setOffscreen(false);
			return;
		}
		if (typeof IntersectionObserver === "undefined" || ref.current === null) {
			setOffscreen(false);
			return;
		}

		const observer = new IntersectionObserver(
			(entries) => {
				const entry = entries[0];
				if (entry) setOffscreen(!entry.isIntersecting);
			},
			{ threshold: 0 },
		);

		observer.observe(ref.current);
		return () => observer.disconnect();
	}, [enabled, ref]);

	return offscreen;
}
