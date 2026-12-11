import { useEffect, useRef, useState } from "react";
import type { AiThoughtStatus, AiThoughtTimerClock } from "./types.js";

const DEFAULT_CLOCK: AiThoughtTimerClock = {
	now: () => Date.now(),
};

/** Options for the {@link useThoughtTimer} stopwatch hook. */
export interface UseThoughtTimerOptions {
	readonly status: AiThoughtStatus;
	readonly durationMs?: number | undefined;
	readonly autoTimer?: boolean | undefined;
	readonly intervalMs?: number | undefined;
	readonly clock?: AiThoughtTimerClock | undefined;
}

/**
 * Formats an elapsed duration in milliseconds into a compact human-readable label.
 *
 * Examples:
 * - `0` -> `"0.0s"`
 * - `4200` -> `"4.2s"`
 * - `65000` -> `"1m 5s"`
 */
export function formatDuration(ms: number): string {
	const safeMs = Number.isFinite(ms) ? Math.max(0, ms) : 0;
	if (safeMs < 60_000) {
		return `${(safeMs / 1000).toFixed(1)}s`;
	}
	const totalSeconds = Math.floor(safeMs / 1000);
	const minutes = Math.floor(totalSeconds / 60);
	const seconds = totalSeconds % 60;
	return `${minutes}m ${seconds}s`;
}

/**
 * SSR- and hydration-safe stopwatch hook for AI thinking traces.
 *
 * Starts ticking automatically when `status === "thinking"` and freezes cleanly
 * at the final elapsed duration when `status` transitions to `"done"` or `"error"`.
 */
export function useThoughtTimer({
	status,
	durationMs,
	autoTimer = true,
	intervalMs = 100,
	clock,
}: UseThoughtTimerOptions): number {
	const [elapsedMs, setElapsedMs] = useState(0);
	const startTimeRef = useRef<number | null>(null);
	const clockRef = useRef<AiThoughtTimerClock>(clock ?? DEFAULT_CLOCK);
	clockRef.current = clock ?? DEFAULT_CLOCK;

	useEffect(() => {
		if (durationMs !== undefined || !autoTimer) {
			startTimeRef.current = null;
			return;
		}

		if (status === "thinking") {
			const startTime = clockRef.current.now();
			startTimeRef.current = startTime;
			setElapsedMs(0);

			const tickMs = Math.max(16, intervalMs);
			const timerId = setInterval(() => {
				setElapsedMs(Math.max(0, clockRef.current.now() - startTime));
			}, tickMs);

			return () => {
				clearInterval(timerId);
			};
		}

		if (status === "idle") {
			startTimeRef.current = null;
			setElapsedMs(0);
			return;
		}

		if (startTimeRef.current !== null) {
			setElapsedMs(Math.max(0, clockRef.current.now() - startTimeRef.current));
			startTimeRef.current = null;
		}
		return undefined;
	}, [status, durationMs, autoTimer, intervalMs]);

	if (durationMs !== undefined) {
		return Number.isFinite(durationMs) ? Math.max(0, durationMs) : 0;
	}

	return elapsedMs;
}
