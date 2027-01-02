import {
	addDays,
	endOfMonth,
	makeLocalDate,
	startOfDay,
	startOfMonth,
} from "./date-utils.js";
import type { DayTimePreset } from "./types.js";

/**
 * Built-in SaaS quick presets relative to `referenceDate`:
 * Today, Yesterday, Last 7 Days, Last 30 Days, This Month, and Last Month.
 */
export function createDefaultPresets(
	_referenceDate?: Date,
): readonly DayTimePreset[] {
	return [
		{
			id: "today",
			label: "Today",
			getRange: (ref) => {
				const d = startOfDay(ref);
				return { start: d, end: d };
			},
		},
		{
			id: "yesterday",
			label: "Yesterday",
			getRange: (ref) => {
				const d = addDays(startOfDay(ref), -1);
				return { start: d, end: d };
			},
		},
		{
			id: "last-7-days",
			label: "Last 7 Days",
			getRange: (ref) => {
				const end = startOfDay(ref);
				return { start: addDays(end, -6), end };
			},
		},
		{
			id: "last-30-days",
			label: "Last 30 Days",
			getRange: (ref) => {
				const end = startOfDay(ref);
				return { start: addDays(end, -29), end };
			},
		},
		{
			id: "this-month",
			label: "This Month",
			getRange: (ref) => ({
				start: startOfMonth(ref),
				end: endOfMonth(ref),
			}),
		},
		{
			id: "last-month",
			label: "Last Month",
			getRange: (ref) => {
				const prev = makeLocalDate(ref.getFullYear(), ref.getMonth() - 1, 1);
				return { start: startOfMonth(prev), end: endOfMonth(prev) };
			},
		},
	];
}

/**
 * Optional Indian Fiscal Year preset (`Apr 1 – Mar 31`) for GST, accounting,
 * and FinTech dashboards.
 */
export function indianFiscalYearPreset(
	label = "Indian FY (Apr–Mar)",
): DayTimePreset {
	return {
		id: "indian-fy",
		label,
		getRange: (ref) => {
			const fyStartYear =
				ref.getMonth() >= 3 ? ref.getFullYear() : ref.getFullYear() - 1;
			return {
				start: makeLocalDate(fyStartYear, 3, 1),
				end: makeLocalDate(fyStartYear + 1, 2, 31),
			};
		},
	};
}
