import { useEffect, useRef, useState } from "react";
import { DigitStrip } from "./number-reel.js";
import { AURA_TEXT_PALETTES, cn } from "./palettes.js";
import { AuraTextStyles } from "./styles.js";
import type { CountdownReelProps } from "./types.js";

function toTargetMs(targetDate: Date | number | string): number {
	if (typeof targetDate === "number") return targetDate;
	if (targetDate instanceof Date) return targetDate.getTime();
	return Date.parse(targetDate);
}

/**
 * Date/Time & Duration rolling odometer countdown with smooth urgent alarm
 * color transition (`data-tw-urgent="true"`) and zero-spam `aria-live` updates.
 */
export function CountdownReel({
	targetDate,
	durationSeconds,
	urgentThresholdSeconds = 30,
	urgentPulse = true,
	palette = "cyan",
	urgentClassName,
	showDays = false,
	showHours = false,
	format = "colon",
	completedContent,
	onUrgent,
	onComplete,
	paused = false,
	clock,
	className,
	style,
	...rest
}: CountdownReelProps) {
	const nowFn = clock?.now ?? Date.now;
	const [remaining, setRemaining] = useState<number>(() =>
		durationSeconds !== undefined
			? Math.max(0, Math.floor(durationSeconds))
			: 0,
	);
	const [announcement, setAnnouncement] = useState("");
	const urgentFiredRef = useRef(false);
	const completeFiredRef = useRef(false);
	const endMsRef = useRef<number | null>(null);

	useEffect(() => {
		urgentFiredRef.current = false;
		completeFiredRef.current = false;
		setAnnouncement("");

		if (targetDate !== undefined) {
			const target = toTargetMs(targetDate);
			endMsRef.current = target;
			setRemaining(Math.max(0, Math.ceil((target - nowFn()) / 1000)));
		} else if (durationSeconds !== undefined) {
			const secs = Math.max(0, Math.floor(durationSeconds));
			endMsRef.current = nowFn() + secs * 1000;
			setRemaining(secs);
		}
	}, [durationSeconds, nowFn, targetDate]);

	useEffect(() => {
		if (paused) return;
		const id = setInterval(() => {
			if (endMsRef.current === null) return;
			const next = Math.max(0, Math.ceil((endMsRef.current - nowFn()) / 1000));
			setRemaining(next);
		}, 250);
		return () => clearInterval(id);
	}, [nowFn, paused]);

	const isComplete = remaining === 0 && endMsRef.current !== null;
	const isUrgent = remaining > 0 && remaining <= urgentThresholdSeconds;

	useEffect(() => {
		if (isUrgent && !urgentFiredRef.current) {
			urgentFiredRef.current = true;
			setAnnouncement(`${remaining} seconds remaining`);
			onUrgent?.();
		}
	}, [isUrgent, onUrgent, remaining]);

	useEffect(() => {
		if (isComplete && !completeFiredRef.current) {
			completeFiredRef.current = true;
			setAnnouncement("Countdown complete");
			onComplete?.();
		}
	}, [isComplete, onComplete]);

	const days = Math.floor(remaining / 86400);
	const hours = Math.floor((remaining % 86400) / 3600);
	const minutes = Math.floor((remaining % 3600) / 60);
	const seconds = remaining % 60;

	const includeDays = showDays || days > 0;
	const includeHours = showHours || includeDays || hours > 0;

	const parts: Array<{ value: number; unit: string }> = [];
	if (includeDays) parts.push({ value: days, unit: "d" });
	if (includeHours) parts.push({ value: hours, unit: "h" });
	parts.push({ value: minutes, unit: "m" });
	parts.push({ value: seconds, unit: "s" });

	const normalColor = AURA_TEXT_PALETTES[palette].primary;

	return (
		<div
			{...rest}
			className={cn(
				"inline-flex items-baseline gap-1 font-mono tabular-nums transition-colors duration-500",
				isUrgent && (urgentClassName ?? "text-rose-500 dark:text-red-400"),
				className,
			)}
			data-tw-at="countdown"
			data-tw-complete={isComplete ? "true" : "false"}
			data-tw-paused={paused ? "true" : "false"}
			data-tw-urgent={isUrgent ? "true" : "false"}
			style={{
				color: isUrgent ? undefined : normalColor,
				animation:
					isUrgent && urgentPulse
						? "tw-at-alarm 1s ease-in-out infinite"
						: undefined,
				...style,
			}}
		>
			<AuraTextStyles />
			<span aria-live="polite" className="sr-only">
				{announcement}
			</span>
			{isComplete && completedContent ? (
				completedContent
			) : (
				<span aria-hidden="true" className="inline-flex items-baseline gap-1">
					{parts.map((part, idx) => {
						const tens = Math.floor(part.value / 10) % 10;
						const ones = part.value % 10;
						return (
							<span className="inline-flex items-baseline" key={part.unit}>
								<DigitStrip digit={tens} durationMs={320} />
								<DigitStrip digit={ones} durationMs={320} />
								{format === "labels" ? (
									<span className="ml-0.5 text-[0.7em] opacity-75">
										{part.unit}
									</span>
								) : (
									idx < parts.length - 1 && (
										<span className="mx-0.5 opacity-60">:</span>
									)
								)}
							</span>
						);
					})}
				</span>
			)}
		</div>
	);
}
