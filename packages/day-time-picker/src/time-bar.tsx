import { useId } from "react";
import { setTimeParts } from "./date-utils.js";
import { ClockIcon } from "./icons.js";
import { cn } from "./palettes.js";
import type { DayTimeFormat, DayTimeMinuteStep } from "./types.js";

export interface TimeControlProps {
	readonly label: string;
	readonly date: Date | null;
	readonly fallbackDate: Date;
	readonly timeFormat: DayTimeFormat;
	readonly minuteStep: DayTimeMinuteStep;
	readonly showSeconds: boolean;
	readonly disabled?: boolean | undefined;
	readonly onChange: (next: Date) => void;
}

function pad2(n: number): string {
	return String(n).padStart(2, "0");
}

function TimeGroup({
	label,
	date,
	fallbackDate,
	timeFormat,
	minuteStep,
	showSeconds,
	disabled,
	onChange,
}: TimeControlProps) {
	const id = useId();
	const active = date ?? fallbackDate;
	const hours24 = active.getHours();
	const minutes = active.getMinutes();
	const seconds = active.getSeconds();

	const is12h = timeFormat === "12h";
	const period: "AM" | "PM" = hours24 >= 12 ? "PM" : "AM";
	const displayHour = is12h ? hours24 % 12 || 12 : hours24;

	const hourOptions = is12h
		? Array.from({ length: 12 }, (_, i) => i + 1)
		: Array.from({ length: 24 }, (_, i) => i);

	const minuteOptions: number[] = [];
	for (let m = 0; m < 60; m += minuteStep) minuteOptions.push(m);
	if (!minuteOptions.includes(minutes)) {
		minuteOptions.push(minutes);
		minuteOptions.sort((a, b) => a - b);
	}

	const secondOptions = Array.from({ length: 60 }, (_, i) => i);

	const handleHourChange = (raw: number) => {
		const nextH = is12h ? (period === "PM" ? (raw % 12) + 12 : raw % 12) : raw;
		onChange(setTimeParts(active, nextH, minutes, seconds));
	};

	const handlePeriodToggle = (nextPeriod: "AM" | "PM") => {
		if (nextPeriod === period) return;
		const nextH = nextPeriod === "PM" ? (hours24 % 12) + 12 : hours24 % 12;
		onChange(setTimeParts(active, nextH, minutes, seconds));
	};

	const selectClass =
		"twdtp-focus rounded-md border border-slate-200/90 bg-white px-1.5 py-1 text-xs font-medium tabular-nums text-slate-800 disabled:opacity-45 dark:border-white/12 dark:bg-slate-900 dark:text-slate-100";

	return (
		<div className="flex flex-wrap items-center gap-1.5">
			<span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
				<ClockIcon className="h-3.5 w-3.5" />
				<span>{label}</span>
			</span>

			<select
				aria-label={`${label} hour`}
				className={selectClass}
				disabled={disabled}
				id={`${id}-h`}
				onChange={(e) => handleHourChange(Number(e.target.value))}
				value={displayHour}
			>
				{hourOptions.map((h) => (
					<option key={h} value={h}>
						{pad2(h)}
					</option>
				))}
			</select>

			<span aria-hidden="true" className="text-xs opacity-60">
				:
			</span>

			<select
				aria-label={`${label} minute`}
				className={selectClass}
				disabled={disabled}
				id={`${id}-m`}
				onChange={(e) =>
					onChange(
						setTimeParts(active, hours24, Number(e.target.value), seconds),
					)
				}
				value={minutes}
			>
				{minuteOptions.map((m) => (
					<option key={m} value={m}>
						{pad2(m)}
					</option>
				))}
			</select>

			{showSeconds && (
				<>
					<span aria-hidden="true" className="text-xs opacity-60">
						:
					</span>
					<select
						aria-label={`${label} second`}
						className={selectClass}
						disabled={disabled}
						id={`${id}-s`}
						onChange={(e) =>
							onChange(
								setTimeParts(active, hours24, minutes, Number(e.target.value)),
							)
						}
						value={seconds}
					>
						{secondOptions.map((s) => (
							<option key={s} value={s}>
								{pad2(s)}
							</option>
						))}
					</select>
				</>
			)}

			{is12h && (
				<fieldset
					aria-label={`${label} AM or PM`}
					className="m-0 inline-flex rounded-md border border-slate-200/90 p-0.5 dark:border-white/12"
				>
					{(["AM", "PM"] as const).map((p) => (
						<button
							aria-pressed={period === p}
							className={cn(
								"twdtp-focus rounded px-1.5 py-0.5 text-[11px] font-semibold transition-colors",
								period === p
									? "twdtp-selected"
									: "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10",
							)}
							disabled={disabled}
							key={p}
							onClick={() => handlePeriodToggle(p)}
							type="button"
						>
							{p}
						</button>
					))}
				</fieldset>
			)}
		</div>
	);
}

export interface TimeBarProps {
	readonly mode: "single" | "range";
	readonly singleDate: Date | null;
	readonly range: {
		readonly start: Date | null;
		readonly end: Date | null;
	} | null;
	readonly fallbackDate: Date;
	readonly timeFormat: DayTimeFormat;
	readonly minuteStep: DayTimeMinuteStep;
	readonly showSeconds: boolean;
	readonly className?: string | undefined;
	readonly onSingleTimeChange: (next: Date) => void;
	readonly onRangeTimeChange: (edge: "start" | "end", next: Date) => void;
}

export function TimeBar({
	mode,
	singleDate,
	range,
	fallbackDate,
	timeFormat,
	minuteStep,
	showSeconds,
	className,
	onSingleTimeChange,
	onRangeTimeChange,
}: TimeBarProps) {
	return (
		<div
			className={cn(
				"flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 px-3.5 py-2.5 dark:border-white/10",
				className,
			)}
		>
			{mode === "single" ? (
				<TimeGroup
					date={singleDate}
					fallbackDate={fallbackDate}
					label="Time"
					minuteStep={minuteStep}
					onChange={onSingleTimeChange}
					showSeconds={showSeconds}
					timeFormat={timeFormat}
				/>
			) : (
				<>
					<TimeGroup
						date={range?.start ?? null}
						fallbackDate={fallbackDate}
						label="Start"
						minuteStep={minuteStep}
						onChange={(next) => onRangeTimeChange("start", next)}
						showSeconds={showSeconds}
						timeFormat={timeFormat}
					/>
					<TimeGroup
						date={range?.end ?? null}
						disabled={!range?.start}
						fallbackDate={range?.start ?? fallbackDate}
						label="End"
						minuteStep={minuteStep}
						onChange={(next) => onRangeTimeChange("end", next)}
						showSeconds={showSeconds}
						timeFormat={timeFormat}
					/>
				</>
			)}
		</div>
	);
}
