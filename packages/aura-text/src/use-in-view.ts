import { type RefObject, useEffect, useState } from "react";

/**
 * SSR-safe `IntersectionObserver` hook for both one-shot scroll reveals
 * (`once: true`) and off-screen animation pausing (`once: false`).
 */
export function useInView(
	ref: RefObject<HTMLElement | null>,
	enabled: boolean,
	once = false,
): boolean {
	const [inView, setInView] = useState(!enabled);

	useEffect(() => {
		if (!enabled) {
			setInView(true);
			return;
		}
		if (typeof IntersectionObserver === "undefined" || ref.current === null) {
			setInView(true);
			return;
		}

		const observer = new IntersectionObserver(
			(entries) => {
				const entry = entries[0];
				if (!entry) return;
				if (entry.isIntersecting) {
					setInView(true);
					if (once) observer.disconnect();
				} else if (!once) {
					setInView(false);
				}
			},
			{ threshold: 0 },
		);

		observer.observe(ref.current);
		return () => observer.disconnect();
	}, [enabled, once, ref]);

	return inView;
}
