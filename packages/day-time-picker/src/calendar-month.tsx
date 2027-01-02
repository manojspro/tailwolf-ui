import type { KeyboardEvent } from "react";
import {
	addDays,
	addMonths,
	buildMonthGrid,
	compareDays,
	formatAccessibleDay,
	isDateDisabled,
	isSameDay,
	toDateKey,
} from "./date-utils.js";
import { ChevronLeftIcon, ChevronRightIcon } from "./icons.js";
import { cn } from "./palettes.js";
import type {
	DayTimeConstraints,
	DayTimePickerMode,
	DayTimeRange,
	DayTimeWeekStart,
} from "./types.js";

export interface CalendarMonthProps {
	readonly monthDate: Date;
	readonly mode: DayTimePickerMode;
	readonly selectedDate: Date | null;
	readonly selectedRange: DayTimeRange | null;
	readonly hoveredDate: Date | null;
	readonly today: Date | null;
	readonly focusedDate: Date;
	readonly locale: string;
	readonly weekStartsOn: DayTimeWeekStart;
	readonly weekdayLabels: readonly string[];
	readonly monthLabels: readonly string[];
	readonly years: readonly number[];
	readonly constraints: DayTimeConstraints;
	readonly showPrevNav: boolean;
	readonly showNextNav: boolean;
	readonly showJumpControls: boolean;
	readonly daySizeClass: string;
	readonly calendarClassName?: string | undefined;
	readonly dayClassName?: string | undefined;
	readonly registerDayRef: (key: string, el: HTMLButtonElement | null) => void;
	readonly onPrevMonth: () => void;
	readonly onNextMonth: () => void;
	readonly onJumpMonthYear: (year: number, month: number) => void;
	readonly onSelectDay: (date: Date) => void;
	readonly onHoverDay: (date: Date | null) => void;
	readonly onFocusMove: (target: Date) => void;
}

export function CalendarMonth({
	monthDate,
	mode,
	selectedDate,
	selectedRange,
	hoveredDate,
	today,
	focusedDate,
	locale,
	weekStartsOn,
	weekdayLabels,
	monthLabels,
	years,
	constraints,
	showPrevNav,
	showNextNav,
	showJumpControls,
	daySizeClass,
	calendarClassName,
	dayClassName,
	registerDayRef,
	onPrevMonth,
	onNextMonth,
	onJumpMonthYear,
	onSelectDay,
	onHoverDay,
	onFocusMove,
}: CalendarMonthProps) {
	const year = monthDate.getFullYear();
	const month = monthDate.getMonth();
	const weeks = buildMonthGrid(year, month, weekStartsOn);

	const previewStart = selectedRange?.start ?? null;
	const previewEnd =
		selectedRange?.end ??
		(mode === "range" && previewStart && hoveredDate ? hoveredDate : null);
	const [spanStart, spanEnd] =
		previewStart && previewEnd
			? compareDays(previewStart, previewEnd) <= 0
				? [previewStart, previewEnd]
				: [previewEnd, previewStart]
			: [previewStart, previewEnd];

	const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, day: Date) => {
		let next: Date | null = null;
		switch (e.key) {
			case "ArrowLeft":
				next = addDays(day, -1);
				break;
			case "ArrowRight":
				next = addDays(day, 1);
				break;
			case "ArrowUp":
				next = addDays(day, -7);
				break;
			case "ArrowDown":
				next = addDays(day, 7);
				break;
			case "Home": {
				const offset = (day.getDay() - weekStartsOn + 7) % 7;
				next = addDays(day, -offset);
				break;
			}
			case "End": {
				const offset = (day.getDay() - weekStartsOn + 7) % 7;
				next = addDays(day, 6 - offset);
				break;
			}
			case "PageUp":
				next = addMonths(day, -1);
				break;
			case "PageDown":
				next = addMonths(day, 1);
				break;
			default:
				return;
		}
		e.preventDefault();
		onFocusMove(next);
	};

	const monthTitle = `${monthLabels[month] ?? ""} ${year}`;

	return (
		<div className={cn("min-w-[236px]", calendarClassName)}>
			<div className="mb-2.5 flex items-center justify-between gap-1.5">
				{showPrevNav ? (
					<button
						aria-label="Previous month"
						className="twdtp-focus inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200/90 text-slate-600 hover:bg-slate-100 dark:border-white/12 dark:text-slate-300 dark:hover:bg-white/10"
						onClick={onPrevMonth}
						type="button"
					>
						<ChevronLeftIcon />
					</button>
				) : (
					<span className="h-7 w-7" />
				)}

				{showJumpControls ? (
					<div className="flex items-center gap-1">
						<select
							aria-label="Select month"
							className="twdtp-focus rounded-md border border-slate-200/90 bg-transparent px-1.5 py-1 text-xs font-semibold dark:border-white/12 dark:bg-slate-900"
							onChange={(e) => onJumpMonthYear(year, Number(e.target.value))}
							value={month}
						>
							{monthLabels.map((label, idx) => (
								<option key={label} value={idx}>
									{label}
								</option>
							))}
						</select>
						<select
							aria-label="Select year"
							className="twdtp-focus rounded-md border border-slate-200/90 bg-transparent px-1.5 py-1 text-xs font-semibold tabular-nums dark:border-white/12 dark:bg-slate-900"
							onChange={(e) => onJumpMonthYear(Number(e.target.value), month)}
							value={year}
						>
							{years.map((y) => (
								<option key={y} value={y}>
									{y}
								</option>
							))}
						</select>
					</div>
				) : (
					<span className="text-xs font-semibold tracking-tight">
						{monthTitle}
					</span>
				)}

				{showNextNav ? (
					<button
						aria-label="Next month"
						className="twdtp-focus inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200/90 text-slate-600 hover:bg-slate-100 dark:border-white/12 dark:text-slate-300 dark:hover:bg-white/10"
						onClick={onNextMonth}
						type="button"
					>
						<ChevronRightIcon />
					</button>
				) : (
					<span className="h-7 w-7" />
				)}
			</div>

			<table
				aria-label={monthTitle}
				className="w-full border-collapse"
				// biome-ignore lint/a11y/noNoninteractiveElementToInteractiveRole: WAI-ARIA Date Picker APG specifies role="grid" on interactive calendar tables.
				role="grid"
			>
				<thead>
					<tr>
						{weekdayLabels.map((label) => (
							<th
								className="pb-1.5 text-center text-[11px] font-medium text-slate-500 dark:text-slate-400"
								key={label}
								scope="col"
							>
								{label}
							</th>
						))}
					</tr>
				</thead>
				<tbody>
					{weeks.map((week) => (
						<tr key={toDateKey(week[0] ?? monthDate)}>
							{week.map((day) => {
								const key = toDateKey(day);
								const outside = day.getMonth() !== month;
								const disabled = isDateDisabled(day, constraints);
								const isToday = isSameDay(day, today);
								const isSingleSelected =
									mode === "single" && isSameDay(day, selectedDate);
								const isRangeStart =
									mode === "range" && isSameDay(day, spanStart);
								const isRangeEnd = mode === "range" && isSameDay(day, spanEnd);
								const isSelected =
									isSingleSelected || isRangeStart || isRangeEnd;
								const isInRange =
									mode === "range" &&
									!outside &&
									spanStart !== null &&
									spanEnd !== null &&
									compareDays(day, spanStart) > 0 &&
									compareDays(day, spanEnd) < 0;
								const isFocusable = !outside && isSameDay(day, focusedDate);

								return (
									<td className="p-0.5 text-center" key={key}>
										<button
											aria-current={isToday ? "date" : undefined}
											aria-label={formatAccessibleDay(day, locale)}
											aria-pressed={isSelected}
											className={cn(
												"twdtp-focus inline-flex items-center justify-center rounded-lg tabular-nums transition-colors",
												daySizeClass,
												outside
													? "text-slate-400/50 dark:text-slate-600"
													: "hover:bg-slate-100 dark:hover:bg-white/10",
												disabled &&
													"cursor-not-allowed opacity-35 line-through hover:bg-transparent dark:hover:bg-transparent",
												isInRange && "twdtp-in-range rounded-md",
												isSelected && !outside && "twdtp-selected",
												isToday && !isSelected && !outside && "twdtp-today",
												dayClassName,
											)}
											data-twdtp-day={key}
											data-twdtp-in-range={isInRange || undefined}
											data-twdtp-outside={outside || undefined}
											data-twdtp-selected={
												(isSelected && !outside) || undefined
											}
											data-twdtp-today={isToday || undefined}
											disabled={disabled}
											onClick={() => onSelectDay(day)}
											onKeyDown={(e) => handleKeyDown(e, day)}
											onMouseEnter={() => {
												if (mode === "range" && !disabled) onHoverDay(day);
											}}
											onMouseLeave={() => {
												if (mode === "range") onHoverDay(null);
											}}
											ref={(el) => {
												if (!outside) registerDayRef(key, el);
											}}
											tabIndex={isFocusable ? 0 : -1}
											type="button"
										>
											{day.getDate()}
										</button>
									</td>
								);
							})}
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);
}
