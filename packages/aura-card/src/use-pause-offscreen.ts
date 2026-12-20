import { type RefObject, useEffect, useState } from "react";

/**
 * Watches a card with `IntersectionObserver` and returns `true` when scrolled
 * outside the viewport (falls back to `false` if unavailable).
 */
export function usePauseOffscreen(
	ref: RefObject<HTMLElement | null>,
	enabled: boolean,
): boolean {
	const [isOffscreen, setIsOffscreen] = useState(false);

	useEffect(() => {
		if (!enabled) {
			setIsOffscreen(false);
			return;
		}
		if (typeof IntersectionObserver === "undefined" || ref.current === null) {
			return;
		}

		const observer = new IntersectionObserver(
			(entries) => {
				const entry = entries[0];
				if (entry) {
					setIsOffscreen(!entry.isIntersecting);
				}
			},
			{ threshold: 0 },
		);

		observer.observe(ref.current);
		return () => observer.disconnect();
	}, [enabled, ref]);

	return isOffscreen;
}
