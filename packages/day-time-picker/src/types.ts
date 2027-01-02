import type { HTMLAttributes, ReactNode } from "react";

/** Selection mode: single date/time or start–end date/time range. */
export type DayTimePickerMode = "single" | "range";

/** 12-hour (AM/PM) or 24-hour time display format. */
export type DayTimeFormat = "12h" | "24h";

/** Allowed minute increment steps for the built-in time picker. */
export type DayTimeMinuteStep = 1 | 5 | 10 | 15 | 30;

/** First day of week: `0` = Sunday, `1` = Monday. */
export type DayTimeWeekStart = 0 | 1;

/** Horizontal alignment of the floating popover relative to the trigger button. */
export type DayTimePopoverAlign = "start" | "end";

/** Whether selections commit immediately or wait for the Cancel / Apply footer. */
export type DayTimeApplyMode = "instant" | "confirm";

/** 6 crisp SaaS visual surface presets. */
export type DayTimePickerVariant =
	| "minimal"
	| "bordered"
	| "glass"
	| "soft"
	| "elevated"
	| "compact";

/** 12 accent palettes matching TailWolf UI Members #5–#9 (`cyan` through `mono`). */
export type DayTimePickerPalette =
	| "cyan"
	| "blue"
	| "turquoise"
	| "emerald"
	| "lime"
	| "violet"
	| "saffron"
	| "amber"
	| "yellow"
	| "red"
	| "rose"
	| "mono";

/** Hex color stops for a single palette (100% parity with Members #5–#9). */
export interface DayTimePickerPaletteConfig {
	readonly primary: string;
	readonly secondary: string;
	readonly accent: string;
}

/** Optional drop-shadow or palette-tinted ambient glow around the picker card/popover. */
export type DayTimePickerShadow = "none" | "sm" | "md" | "lg" | "glow";

/** Start and end date/time span for `"range"` mode. */
export interface DayTimeRange {
	readonly start: Date | null;
	readonly end: Date | null;
}

/** Injectable clock for deterministic SSR and Vitest unit tests. */
export interface DayTimeClock {
	readonly now: () => number;
}

/** Quick preset button rendered in the presets sidebar. */
export interface DayTimePreset {
	/** Unique preset identifier. */
	readonly id: string;
	/** Display label shown on the preset button (e.g. `"Last 7 Days"`). */
	readonly label: string;
	/** Resolves the preset's date range relative to the active reference date. */
	readonly getRange: (referenceDate: Date) => DayTimeRange;
}

/** Rules controlling disabled dates and valid range lengths. */
export interface DayTimeConstraints {
	readonly minDate?: Date | undefined;
	readonly maxDate?: Date | undefined;
	readonly disabledDates?:
		| readonly Date[]
		| ((date: Date) => boolean)
		| undefined;
	readonly disableWeekends?: boolean | undefined;
	readonly minRangeDays?: number | undefined;
	readonly maxRangeDays?: number | undefined;
	readonly allowDisabledInRange?: boolean | undefined;
}

/** Slot-level Tailwind class overrides for granular restyling. */
export interface DayTimePickerClassNames {
	readonly root?: string;
	readonly trigger?: string;
	readonly popover?: string;
	readonly presets?: string;
	readonly calendar?: string;
	readonly day?: string;
	readonly timeBar?: string;
	readonly footer?: string;
}

/** Formatted display context passed to a custom `formatValue` callback. */
export interface DayTimeFormatContext {
	readonly mode: DayTimePickerMode;
	readonly value: Date | null;
	readonly range: DayTimeRange | null;
	readonly enableTime: boolean;
	readonly locale: string;
}

/** Props for `<DayTimePicker />`. */
export interface DayTimePickerProps
	extends Omit<
		HTMLAttributes<HTMLElement>,
		"defaultValue" | "onChange" | "children"
	> {
	/** Selection mode (`"range"` default). */
	readonly mode?: DayTimePickerMode;
	/** Controlled single date/time value (`mode="single"`). */
	readonly value?: Date | null;
	/** Initial uncontrolled single date/time value (`mode="single"`). */
	readonly defaultValue?: Date | null;
	/** Callback fired when the single date/time changes. */
	readonly onChange?: (value: Date | null) => unknown;
	/** Controlled date/time range (`mode="range"`). */
	readonly rangeValue?: DayTimeRange | null;
	/** Initial uncontrolled date/time range (`mode="range"`). */
	readonly defaultRangeValue?: DayTimeRange | null;
	/** Callback fired when the date/time range changes. */
	readonly onRangeChange?: (range: DayTimeRange | null) => unknown;
	/** Number of side-by-side months on desktop (`2` default in range mode, `1` in single mode). */
	readonly numberOfMonths?: 1 | 2;
	/** Enables the built-in Start / End time picker (`false` default). */
	readonly enableTime?: boolean;
	/** 12-hour AM/PM or 24-hour clock format (`"12h"` default). */
	readonly timeFormat?: DayTimeFormat;
	/** Minute step granularity (`5` default). */
	readonly minuteStep?: DayTimeMinuteStep;
	/** Shows a seconds selector alongside hours and minutes (`false` default). */
	readonly showSeconds?: boolean;
	/** Quick SaaS presets sidebar: `true` for built-ins, `false` to hide, or a custom array. */
	readonly presets?: boolean | readonly DayTimePreset[];
	/** Earliest selectable calendar date (inclusive). */
	readonly minDate?: Date;
	/** Latest selectable calendar date (inclusive). */
	readonly maxDate?: Date;
	/** Array of specific blocked dates or a custom `(date) => boolean` predicate. */
	readonly disabledDates?: readonly Date[] | ((date: Date) => boolean);
	/** Disables Saturdays and Sundays (`false` default). */
	readonly disableWeekends?: boolean;
	/** Minimum inclusive number of calendar days allowed in a range. */
	readonly minRangeDays?: number;
	/** Maximum inclusive number of calendar days allowed in a range. */
	readonly maxRangeDays?: number;
	/** When `false`, blocks picking a range that spans across any disabled date (`true` default). */
	readonly allowDisabledInRange?: boolean;
	/** Renders the calendar card directly inline instead of inside a popover (`false` default). */
	readonly inline?: boolean;
	/** Floating popover horizontal alignment (`"start"` default). */
	readonly popoverAlign?: DayTimePopoverAlign;
	/** Shows a 1-click Clear (`×`) button on the popover trigger (`true` default). */
	readonly clearable?: boolean;
	/** `"instant"` commits immediately; `"confirm"` shows Cancel & Apply footer buttons. */
	readonly applyMode?: DayTimeApplyMode;
	/** Controlled popover open state (popover mode only). */
	readonly open?: boolean;
	/** Initial uncontrolled popover open state (`false` default). */
	readonly defaultOpen?: boolean;
	/** Callback fired when popover open state changes. */
	readonly onOpenChange?: (open: boolean) => unknown;
	/** BCP 47 locale tag passed to native `Intl.DateTimeFormat` (`"en-US"` default). */
	readonly locale?: string;
	/** Starting day of the week: `0` (Sunday, default) or `1` (Monday). */
	readonly weekStartsOn?: DayTimeWeekStart;
	/** Custom formatter overriding the trigger display text. */
	readonly formatValue?: (ctx: DayTimeFormatContext) => string;
	/** Initial visible calendar month (prevents SSR `new Date()` mismatch when provided). */
	readonly defaultMonth?: Date;
	/** Deterministic "today" reference date for presets and Today ring (SSR/test safe). */
	readonly referenceDate?: Date;
	/** Injectable clock `{ now: () => number }` for deterministic SSR & unit tests. */
	readonly clock?: DayTimeClock;
	/** Lowest year shown in the fast Year jump dropdown (default `referenceYear - 100`). */
	readonly minYear?: number;
	/** Highest year shown in the fast Year jump dropdown (default `referenceYear + 20`). */
	readonly maxYear?: number;
	/** Placeholder text shown in the trigger when nothing is selected. */
	readonly placeholder?: string;
	/** Optional visible label rendered above the trigger/card. */
	readonly label?: ReactNode;
	/** Accessible label for the picker region and trigger. */
	readonly ariaLabel?: string;
	/** Disables opening or changing the picker (`false` default). */
	readonly disabled?: boolean;
	/** Visual surface style (`"minimal"` default). */
	readonly variant?: DayTimePickerVariant;
	/** Accent color palette matching TailWolf UI Members #5–#9 (`"cyan"` default). */
	readonly palette?: DayTimePickerPalette;
	/** Outer shadow depth or palette-tinted `"glow"`. */
	readonly shadow?: DayTimePickerShadow;
	/** Slot-level class overrides. */
	readonly classNames?: DayTimePickerClassNames;
}
