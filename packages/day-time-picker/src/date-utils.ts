import type {
	DayTimeConstraints,
	DayTimeFormat,
	DayTimeRange,
	DayTimeWeekStart,
} from "./types.js";

/** Creates a DST-safe local calendar Date at midnight (or explicit time). */
export function makeLocalDate(
	year: number,
	month: number,
	day: number,
	hours = 0,
	minutes = 0,
	seconds = 0,
): Date {
	return new Date(year, month, day, hours, minutes, seconds, 0);
}

/** Clones a Date preserving local calendar fields. */
export function cloneDate(date: Date): Date {
	return makeLocalDate(
		date.getFullYear(),
		date.getMonth(),
		date.getDate(),
		date.getHours(),
		date.getMinutes(),
		date.getSeconds(),
	);
}

/** Returns local 00:00:00.000 of the given date. */
export function startOfDay(date: Date): Date {
	return makeLocalDate(date.getFullYear(), date.getMonth(), date.getDate());
}

/** Returns local 23:59:59.000 of the given date. */
export function endOfDay(date: Date): Date {
	return makeLocalDate(
		date.getFullYear(),
		date.getMonth(),
		date.getDate(),
		23,
		59,
		59,
	);
}

/** Returns the first day of the given date's month at 00:00:00. */
export function startOfMonth(date: Date): Date {
	return makeLocalDate(date.getFullYear(), date.getMonth(), 1);
}

/** Returns the last day of the given date's month at 00:00:00. */
export function endOfMonth(date: Date): Date {
	return makeLocalDate(date.getFullYear(), date.getMonth() + 1, 0);
}

/** Adds `delta` calendar days safely across DST boundaries. */
export function addDays(date: Date, delta: number): Date {
	return makeLocalDate(
		date.getFullYear(),
		date.getMonth(),
		date.getDate() + delta,
		date.getHours(),
		date.getMinutes(),
		date.getSeconds(),
	);
}

/** Adds `delta` months safely (clamping day to target month length). */
export function addMonths(date: Date, delta: number): Date {
	const totalMonths = date.getFullYear() * 12 + date.getMonth() + delta;
	const targetYear = Math.floor(totalMonths / 12);
	const targetMonth = ((totalMonths % 12) + 12) % 12;
	const maxDay = getDaysInMonth(targetYear, targetMonth);
	return makeLocalDate(
		targetYear,
		targetMonth,
		Math.min(date.getDate(), maxDay),
		date.getHours(),
		date.getMinutes(),
		date.getSeconds(),
	);
}

/** Returns exact number of days in a given `(year, month)` including leap years. */
export function getDaysInMonth(year: number, month: number): number {
	return new Date(year, month + 1, 0).getDate();
}

/** Formats a local `YYYY-MM-DD` key for maps, refs, and dataset attributes. */
export function toDateKey(date: Date): string {
	const y = date.getFullYear();
	const m = String(date.getMonth() + 1).padStart(2, "0");
	const d = String(date.getDate()).padStart(2, "0");
	return `${y}-${m}-${d}`;
}

/** Compares two dates by calendar day only (`-1`, `0`, or `1`). */
export function compareDays(a: Date, b: Date): -1 | 0 | 1 {
	const ay = a.getFullYear();
	const by = b.getFullYear();
	if (ay !== by) return ay < by ? -1 : 1;
	const am = a.getMonth();
	const bm = b.getMonth();
	if (am !== bm) return am < bm ? -1 : 1;
	const ad = a.getDate();
	const bd = b.getDate();
	if (ad !== bd) return ad < bd ? -1 : 1;
	return 0;
}

/** Returns `true` when two dates share the same local year, month, and day. */
export function isSameDay(
	a: Date | null | undefined,
	b: Date | null | undefined,
): boolean {
	if (!a || !b) return false;
	return compareDays(a, b) === 0;
}

/** DST-safe difference in calendar days (`b - a`) using UTC noon normalization. */
export function diffDays(a: Date, b: Date): number {
	const utcA = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
	const utcB = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
	return Math.round((utcB - utcA) / 86_400_000);
}

/** Copies local hours/minutes/seconds from `source` onto `target`'s calendar day. */
export function applyTimeFrom(target: Date, source: Date | null): Date {
	if (!source) return startOfDay(target);
	return makeLocalDate(
		target.getFullYear(),
		target.getMonth(),
		target.getDate(),
		source.getHours(),
		source.getMinutes(),
		source.getSeconds(),
	);
}

/** Sets local hours, minutes, and seconds on a Date without mutating it. */
export function setTimeParts(
	date: Date,
	hours: number,
	minutes: number,
	seconds = 0,
): Date {
	return makeLocalDate(
		date.getFullYear(),
		date.getMonth(),
		date.getDate(),
		Math.max(0, Math.min(23, hours)),
		Math.max(0, Math.min(59, minutes)),
		Math.max(0, Math.min(59, seconds)),
	);
}

/**
 * Smart Same-Day Time Guard: guarantees `start <= end` whenever both endpoints
 * fall on the same calendar day by clamping the opposite endpoint cleanly.
 */
export function clampSameDayRange(
	start: Date | null,
	end: Date | null,
	changed: "start" | "end",
): DayTimeRange {
	if (!start || !end) return { start, end };
	if (isSameDay(start, end) && start.getTime() > end.getTime()) {
		return changed === "start"
			? { start, end: cloneDate(start) }
			: { start: cloneDate(end), end };
	}
	return { start, end };
}

/** Checks whether a date is blocked by `minDate`, `maxDate`, `disableWeekends`, or `disabledDates`. */
export function isDateDisabled(
	date: Date,
	constraints: DayTimeConstraints,
): boolean {
	if (constraints.minDate && compareDays(date, constraints.minDate) < 0) {
		return true;
	}
	if (constraints.maxDate && compareDays(date, constraints.maxDate) > 0) {
		return true;
	}
	if (constraints.disableWeekends) {
		const dow = date.getDay();
		if (dow === 0 || dow === 6) return true;
	}
	if (constraints.disabledDates) {
		if (typeof constraints.disabledDates === "function") {
			if (constraints.disabledDates(date)) return true;
		} else {
			for (const blocked of constraints.disabledDates) {
				if (isSameDay(date, blocked)) return true;
			}
		}
	}
	return false;
}

/** Validates a candidate `(start, end)` range against `minRangeDays`, `maxRangeDays`, and `allowDisabledInRange`. */
export function validateRangeSelection(
	start: Date,
	end: Date,
	constraints: DayTimeConstraints,
): string | null {
	const [a, b] = compareDays(start, end) <= 0 ? [start, end] : [end, start];
	const spanDays = diffDays(a, b) + 1;

	if (
		constraints.minRangeDays !== undefined &&
		spanDays < constraints.minRangeDays
	) {
		return `Select at least ${constraints.minRangeDays} days`;
	}
	if (
		constraints.maxRangeDays !== undefined &&
		spanDays > constraints.maxRangeDays
	) {
		return `Select at most ${constraints.maxRangeDays} days`;
	}
	if (constraints.allowDisabledInRange === false) {
		for (let i = 0; i < spanDays; i += 1) {
			if (isDateDisabled(addDays(a, i), constraints)) {
				return "Range cannot include unavailable dates";
			}
		}
	}
	return null;
}

/** Builds a 6-week (42-cell) calendar grid of local Dates for `(year, month)`. */
export function buildMonthGrid(
	year: number,
	month: number,
	weekStartsOn: DayTimeWeekStart = 0,
): readonly (readonly Date[])[] {
	const firstDay = makeLocalDate(year, month, 1);
	const leading = (firstDay.getDay() - weekStartsOn + 7) % 7;
	const gridStart = addDays(firstDay, -leading);

	const weeks: Date[][] = [];
	for (let w = 0; w < 6; w += 1) {
		const week: Date[] = [];
		for (let d = 0; d < 7; d += 1) {
			week.push(addDays(gridStart, w * 7 + d));
		}
		weeks.push(week);
	}
	return weeks;
}

/** Returns localized short weekday labels ordered by `weekStartsOn` via native `Intl`. */
export function getWeekdayLabels(
	locale: string,
	weekStartsOn: DayTimeWeekStart = 0,
): readonly string[] {
	const fmt = new Intl.DateTimeFormat(locale, { weekday: "short" });
	// 2024-01-07 is a Sunday
	const baseSunday = makeLocalDate(2024, 0, 7);
	return Array.from({ length: 7 }, (_, i) =>
		fmt.format(addDays(baseSunday, (weekStartsOn + i) % 7)),
	);
}

/** Returns all 12 localized month names via native `Intl`. */
export function getMonthLabels(locale: string): readonly string[] {
	const fmt = new Intl.DateTimeFormat(locale, { month: "long" });
	return Array.from({ length: 12 }, (_, m) =>
		fmt.format(makeLocalDate(2024, m, 1)),
	);
}

/** Formats a single Date (with optional 12h/24h time) using native `Intl.DateTimeFormat`. */
export function formatDateDisplay(
	date: Date,
	locale: string,
	enableTime: boolean,
	timeFormat: DayTimeFormat,
	showSeconds = false,
): string {
	const options: Intl.DateTimeFormatOptions = {
		year: "numeric",
		month: "short",
		day: "numeric",
	};
	if (enableTime) {
		options.hour = "2-digit";
		options.minute = "2-digit";
		options.hour12 = timeFormat === "12h";
		if (showSeconds) options.second = "2-digit";
	}
	return new Intl.DateTimeFormat(locale, options).format(date);
}

/** Formats an accessible full date label for `aria-label` on calendar day buttons. */
export function formatAccessibleDay(date: Date, locale: string): string {
	return new Intl.DateTimeFormat(locale, {
		weekday: "long",
		year: "numeric",
		month: "long",
		day: "numeric",
	}).format(date);
}
