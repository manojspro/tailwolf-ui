import { type RefObject, useEffect, useState } from "react";

/**
 * Watches a stage element with `IntersectionObserver` and returns
 * whenever it is scrolled outside the viewport (gracefully falls back to
 * `fasle` when `IntersectionObserver is unavailable`).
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
	});
	return isOffscreen;
}
