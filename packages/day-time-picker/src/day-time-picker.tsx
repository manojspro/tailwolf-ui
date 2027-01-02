import {
	type CSSProperties,
	useCallback,
	useEffect,
	useId,
	useMemo,
	useRef,
	useState,
} from "react";
import { CalendarMonth } from "./calendar-month.js";
import {
	addMonths,
	applyTimeFrom,
	clampSameDayRange,
	compareDays,
	formatDateDisplay,
	getMonthLabels,
	getWeekdayLabels,
	makeLocalDate,
	startOfDay,
	startOfMonth,
	toDateKey,
	validateRangeSelection,
} from "./date-utils.js";
import { CalendarIcon, ClearIcon } from "./icons.js";
import {
	cn,
	DAY_TIME_PICKER_CSS,
	DAY_TIME_PICKER_PALETTES,
	DAY_TIME_PICKER_SHADOWS,
	DAY_TIME_PICKER_VARIANTS,
	getPaletteInk,
} from "./palettes.js";
import { createDefaultPresets } from "./presets.js";
import { TimeBar } from "./time-bar.js";
import type {
	DayTimeConstraints,
	DayTimePickerProps,
	DayTimePreset,
	DayTimeRange,
} from "./types.js";

const SSR_FALLBACK_DATE = makeLocalDate(2026, 0, 1);

/**
 * `<DayTimePicker />` — Lightweight, zero-dependency React + Tailwind Single Date,
 * Dual-Month DateRange & 12h/24h Time Picker with Quick SaaS Presets & native `Intl`.
 */
export function DayTimePicker(props: DayTimePickerProps) {
	const {
		mode = "range",
		value,
		defaultValue = null,
		onChange,
		rangeValue,
		defaultRangeValue = null,
		onRangeChange,
		numberOfMonths,
		enableTime = false,
		timeFormat = "12h",
		minuteStep = 5,
		showSeconds = false,
		presets,
		minDate,
		maxDate,
		disabledDates,
		disableWeekends = false,
		minRangeDays,
		maxRangeDays,
		allowDisabledInRange = true,
		inline = false,
		popoverAlign = "start",
		clearable = true,
		applyMode,
		open,
		defaultOpen = false,
		onOpenChange,
		locale = "en-US",
		weekStartsOn = 0,
		formatValue,
		defaultMonth,
		referenceDate,
		clock,
		minYear,
		maxYear,
		placeholder,
		label,
		ariaLabel,
		disabled = false,
		variant = "minimal",
		palette = "cyan",
		shadow,
		className,
		classNames,
		style,
		id,
		...rest
	} = props;

	const generatedId = useId();
	const rootId = id ?? generatedId;
	const popoverId = `${rootId}-popover`;
	const labelId = `${rootId}-label`;

	const rootRef = useRef<HTMLElement | null>(null);
	const triggerRef = useRef<HTMLButtonElement | null>(null);
	const dayRefs = useRef<Record<string, HTMLButtonElement>>({});
	const pendingFocusKey = useRef<string | null>(null);

	const explicitRefDate = useMemo(() => {
		if (referenceDate) return startOfDay(referenceDate);
		if (clock) return startOfDay(new Date(clock.now()));
		return null;
	}, [referenceDate, clock]);

	const [hydratedToday, setHydratedToday] = useState<Date | null>(
		explicitRefDate,
	);
	const today = explicitRefDate ?? hydratedToday;
	const effectiveRefDate = today ?? defaultMonth ?? SSR_FALLBACK_DATE;

	const [internalSingle, setInternalSingle] = useState<Date | null>(
		defaultValue,
	);
	const committedSingle = value !== undefined ? value : internalSingle;

	const [internalRange, setInternalRange] = useState<DayTimeRange | null>(
		defaultRangeValue,
	);
	const committedRange = rangeValue !== undefined ? rangeValue : internalRange;

	const resolvedApplyMode = applyMode ?? (enableTime ? "confirm" : "instant");
	const resolvedMonths = numberOfMonths ?? (mode === "range" ? 2 : 1);

	const [draftSingle, setDraftSingle] = useState<Date | null>(committedSingle);
	const [draftRange, setDraftRange] = useState<DayTimeRange | null>(
		committedRange,
	);
	const [hoveredDate, setHoveredDate] = useState<Date | null>(null);
	const [rangeHint, setRangeHint] = useState<string | null>(null);

	const [internalOpen, setInternalOpen] = useState(defaultOpen);
	const isOpen = inline ? true : open !== undefined ? open : internalOpen;

	const initialAnchor =
		defaultMonth ??
		(mode === "single" ? committedSingle : committedRange?.start) ??
		explicitRefDate ??
		SSR_FALLBACK_DATE;

	const [viewMonth, setViewMonth] = useState<Date>(() =>
		startOfMonth(initialAnchor),
	);
	const [focusedDate, setFocusedDate] = useState<Date>(() =>
		startOfDay(initialAnchor),
	);

	// Safe browser-only "today" hydration when no deterministic anchor was passed
	useEffect(() => {
		if (explicitRefDate) {
			setHydratedToday(explicitRefDate);
			return;
		}
		const now = startOfDay(new Date());
		setHydratedToday(now);
		if (!defaultMonth && !committedSingle && !committedRange?.start) {
			setViewMonth(startOfMonth(now));
			setFocusedDate(now);
		}
	}, [explicitRefDate, defaultMonth, committedSingle, committedRange?.start]);

	// Keep draft synced when controlled values update externally
	useEffect(() => {
		setDraftSingle(committedSingle);
	}, [committedSingle]);

	useEffect(() => {
		setDraftRange(committedRange);
	}, [committedRange]);

	const setOpenState = useCallback(
		(next: boolean, restoreFocus = false) => {
			if (inline) return;
			if (open === undefined) setInternalOpen(next);
			onOpenChange?.(next);
			if (!next) {
				setHoveredDate(null);
				setRangeHint(null);
				if (restoreFocus) triggerRef.current?.focus();
			} else {
				setDraftSingle(committedSingle);
				setDraftRange(committedRange);
			}
		},
		[inline, open, onOpenChange, committedSingle, committedRange],
	);

	// Close floating popover on Escape or outside pointerdown
	useEffect(() => {
		if (inline || !isOpen) return;
		const onKey = (e: globalThis.KeyboardEvent) => {
			if (e.key === "Escape") {
				e.preventDefault();
				setOpenState(false, true);
			}
		};
		const onPointerDown = (e: PointerEvent) => {
			if (
				rootRef.current &&
				e.target instanceof Node &&
				!rootRef.current.contains(e.target)
			) {
				setOpenState(false, false);
			}
		};
		document.addEventListener("keydown", onKey);
		document.addEventListener("pointerdown", onPointerDown);
		return () => {
			document.removeEventListener("keydown", onKey);
			document.removeEventListener("pointerdown", onPointerDown);
		};
	}, [inline, isOpen, setOpenState]);

	// Move DOM focus after arrow-key navigation (including across month changes)
	useEffect(() => {
		if (!pendingFocusKey.current) return;
		const key = pendingFocusKey.current;
		pendingFocusKey.current = null;
		dayRefs.current[key]?.focus();
	});

	const constraints: DayTimeConstraints = useMemo(
		() => ({
			minDate,
			maxDate,
			disabledDates,
			disableWeekends,
			minRangeDays,
			maxRangeDays,
			allowDisabledInRange,
		}),
		[
			minDate,
			maxDate,
			disabledDates,
			disableWeekends,
			minRangeDays,
			maxRangeDays,
			allowDisabledInRange,
		],
	);

	const resolvedPresets: readonly DayTimePreset[] = useMemo(() => {
		const enabled = presets ?? mode === "range";
		if (enabled === false) return [];
		if (enabled === true) return createDefaultPresets(effectiveRefDate);
		return enabled;
	}, [presets, mode, effectiveRefDate]);

	const weekdayLabels = useMemo(
		() => getWeekdayLabels(locale, weekStartsOn),
		[locale, weekStartsOn],
	);
	const monthLabels = useMemo(() => getMonthLabels(locale), [locale]);

	const refYear = effectiveRefDate.getFullYear();
	const yMin = minYear ?? refYear - 100;
	const yMax = maxYear ?? refYear + 20;
	const years = useMemo(() => {
		const list: number[] = [];
		for (let y = yMin; y <= yMax; y += 1) list.push(y);
		return list;
	}, [yMin, yMax]);

	const activeSingle =
		resolvedApplyMode === "confirm" ? draftSingle : committedSingle;
	const activeRange =
		resolvedApplyMode === "confirm" ? draftRange : committedRange;

	const commitSingle = useCallback(
		(next: Date | null, closeAfter = false) => {
			if (value === undefined) setInternalSingle(next);
			setDraftSingle(next);
			onChange?.(next);
			if (closeAfter && !inline) setOpenState(false, true);
		},
		[value, onChange, inline, setOpenState],
	);

	const commitRange = useCallback(
		(next: DayTimeRange | null, closeAfter = false) => {
			if (rangeValue === undefined) setInternalRange(next);
			setDraftRange(next);
			onRangeChange?.(next);
			if (closeAfter && !inline) setOpenState(false, true);
		},
		[rangeValue, onRangeChange, inline, setOpenState],
	);

	const handleSelectDay = useCallback(
		(day: Date) => {
			setRangeHint(null);
			setFocusedDate(startOfDay(day));

			if (mode === "single") {
				const next = enableTime
					? applyTimeFrom(day, activeSingle)
					: startOfDay(day);
				if (resolvedApplyMode === "confirm") {
					setDraftSingle(next);
				} else {
					commitSingle(next, true);
				}
				return;
			}

			// Range mode: start new span if none or already completed
			if (!activeRange?.start || activeRange.end) {
				const startWithTime = enableTime
					? applyTimeFrom(day, activeRange?.start ?? null)
					: startOfDay(day);
				const next: DayTimeRange = { start: startWithTime, end: null };
				if (resolvedApplyMode === "confirm") {
					setDraftRange(next);
				} else {
					commitRange(next, false);
				}
				return;
			}

			// Completing range: auto-swap if clicked date is earlier than start
			const err = validateRangeSelection(activeRange.start, day, constraints);
			if (err) {
				setRangeHint(err);
				return;
			}

			const isReversed = compareDays(day, activeRange.start) < 0;
			const rawStart = isReversed
				? enableTime
					? applyTimeFrom(day, activeRange.start)
					: startOfDay(day)
				: activeRange.start;
			const rawEnd = isReversed
				? enableTime
					? applyTimeFrom(
							activeRange.start,
							activeRange.end ?? activeRange.start,
						)
					: startOfDay(activeRange.start)
				: enableTime
					? applyTimeFrom(day, activeRange.end ?? activeRange.start)
					: startOfDay(day);

			const next = enableTime
				? clampSameDayRange(rawStart, rawEnd, "end")
				: { start: rawStart, end: rawEnd };

			setHoveredDate(null);
			if (resolvedApplyMode === "confirm") {
				setDraftRange(next);
			} else {
				commitRange(next, true);
			}
		},
		[
			mode,
			enableTime,
			activeSingle,
			activeRange,
			resolvedApplyMode,
			constraints,
			commitSingle,
			commitRange,
		],
	);

	const handlePresetClick = useCallback(
		(preset: DayTimePreset) => {
			setRangeHint(null);
			const nextRange = preset.getRange(effectiveRefDate);
			if (nextRange.start) {
				setViewMonth(startOfMonth(nextRange.start));
				setFocusedDate(startOfDay(nextRange.start));
			}

			if (mode === "single") {
				const picked = nextRange.start
					? enableTime
						? applyTimeFrom(nextRange.start, activeSingle)
						: startOfDay(nextRange.start)
					: null;
				if (resolvedApplyMode === "confirm") {
					setDraftSingle(picked);
				} else {
					commitSingle(picked, true);
				}
				return;
			}

			const adjusted =
				enableTime && nextRange.start && nextRange.end
					? clampSameDayRange(
							applyTimeFrom(nextRange.start, activeRange?.start ?? null),
							applyTimeFrom(nextRange.end, activeRange?.end ?? null),
							"end",
						)
					: nextRange;

			if (resolvedApplyMode === "confirm") {
				setDraftRange(adjusted);
			} else {
				commitRange(adjusted, true);
			}
		},
		[
			effectiveRefDate,
			mode,
			enableTime,
			activeSingle,
			activeRange,
			resolvedApplyMode,
			commitSingle,
			commitRange,
		],
	);

	const handleSingleTimeChange = useCallback(
		(next: Date) => {
			if (resolvedApplyMode === "confirm") {
				setDraftSingle(next);
			} else {
				commitSingle(next, false);
			}
		},
		[resolvedApplyMode, commitSingle],
	);

	const handleRangeTimeChange = useCallback(
		(edge: "start" | "end", next: Date) => {
			const baseStart = activeRange?.start ?? startOfDay(effectiveRefDate);
			const baseEnd = activeRange?.end ?? null;
			const guarded =
				edge === "start"
					? clampSameDayRange(next, baseEnd, "start")
					: clampSameDayRange(baseStart, next, "end");
			if (resolvedApplyMode === "confirm") {
				setDraftRange(guarded);
			} else {
				commitRange(guarded, false);
			}
		},
		[activeRange, effectiveRefDate, resolvedApplyMode, commitRange],
	);

	const handleClear = useCallback(() => {
		setRangeHint(null);
		if (mode === "single") {
			commitSingle(null, false);
		} else {
			commitRange(null, false);
		}
	}, [mode, commitSingle, commitRange]);

	const handleApply = useCallback(() => {
		if (mode === "single") {
			commitSingle(draftSingle, true);
		} else {
			commitRange(draftRange, true);
		}
	}, [mode, draftSingle, draftRange, commitSingle, commitRange]);

	const handleCancel = useCallback(() => {
		setDraftSingle(committedSingle);
		setDraftRange(committedRange);
		setRangeHint(null);
		if (!inline) setOpenState(false, true);
	}, [committedSingle, committedRange, inline, setOpenState]);

	const handleFocusMove = useCallback(
		(target: Date) => {
			const safe = startOfDay(target);
			setFocusedDate(safe);
			pendingFocusKey.current = toDateKey(safe);

			const firstVisible = startOfMonth(viewMonth);
			const lastVisible = startOfMonth(
				addMonths(viewMonth, resolvedMonths - 1),
			);
			const targetMonth = startOfMonth(safe);
			if (compareDays(targetMonth, firstVisible) < 0) {
				setViewMonth(targetMonth);
			} else if (compareDays(targetMonth, lastVisible) > 0) {
				setViewMonth(
					startOfMonth(addMonths(targetMonth, -(resolvedMonths - 1))),
				);
			}
		},
		[viewMonth, resolvedMonths],
	);

	const registerDayRef = useCallback(
		(key: string, el: HTMLButtonElement | null) => {
			if (el) dayRefs.current[key] = el;
			else delete dayRefs.current[key];
		},
		[],
	);

	const hasValue =
		mode === "single"
			? committedSingle !== null
			: Boolean(committedRange?.start || committedRange?.end);

	const formattedTriggerText = useMemo(() => {
		if (formatValue) {
			return formatValue({
				mode,
				value: committedSingle,
				range: committedRange,
				enableTime,
				locale,
			});
		}
		if (mode === "single") {
			return committedSingle
				? formatDateDisplay(
						committedSingle,
						locale,
						enableTime,
						timeFormat,
						showSeconds,
					)
				: "";
		}
		if (!committedRange?.start) return "";
		const startStr = formatDateDisplay(
			committedRange.start,
			locale,
			enableTime,
			timeFormat,
			showSeconds,
		);
		if (!committedRange.end) return `${startStr} – …`;
		const endStr = formatDateDisplay(
			committedRange.end,
			locale,
			enableTime,
			timeFormat,
			showSeconds,
		);
		return `${startStr} – ${endStr}`;
	}, [
		formatValue,
		mode,
		committedSingle,
		committedRange,
		enableTime,
		locale,
		timeFormat,
		showSeconds,
	]);

	const defaultPlaceholder =
		placeholder ?? (mode === "single" ? "Pick a date" : "Select date range");

	const vStyles = DAY_TIME_PICKER_VARIANTS[variant];
	const colors = DAY_TIME_PICKER_PALETTES[palette];
	const resolvedShadow = shadow ?? vStyles.defaultShadow;

	const rootStyle: CSSProperties = {
		...({
			"--twdtp-p": colors.primary,
			"--twdtp-s": colors.secondary,
			"--twdtp-a": colors.accent,
			"--twdtp-ink": getPaletteInk(palette),
			"--twdtp-tint": `${colors.primary}22`,
			"--twdtp-ring": `${colors.primary}55`,
			"--twdtp-glow": `${colors.primary}44`,
		} as CSSProperties),
		...style,
	};

	const months = Array.from({ length: resolvedMonths }, (_, i) =>
		addMonths(viewMonth, i),
	);

	const panel = (
		<section
			aria-label={ariaLabel ?? "Date and time selector"}
			className={cn(
				"overflow-hidden rounded-xl",
				vStyles.surface,
				DAY_TIME_PICKER_SHADOWS[resolvedShadow],
				!inline && "absolute z-50 mt-2 w-max max-w-[calc(100vw-2rem)]",
				!inline && (popoverAlign === "end" ? "right-0" : "left-0"),
				inline && "inline-block max-w-full",
				classNames?.popover,
			)}
			data-twdtp-panel=""
			id={popoverId}
		>
			<div className="flex flex-col sm:flex-row">
				{resolvedPresets.length > 0 && (
					<aside
						aria-label="Quick date presets"
						className={cn(
							"flex flex-row flex-wrap gap-1 border-b p-2.5 sm:w-40 sm:flex-col sm:border-r sm:border-b-0",
							vStyles.sidebar,
							classNames?.presets,
						)}
					>
						{resolvedPresets.map((preset) => (
							<button
								className="twdtp-focus rounded-lg px-2.5 py-1.5 text-left text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/10"
								key={preset.id}
								onClick={() => handlePresetClick(preset)}
								type="button"
							>
								{preset.label}
							</button>
						))}
					</aside>
				)}

				<div className="flex flex-col">
					<div
						className={cn(
							"grid gap-5 p-3.5",
							resolvedMonths === 2
								? "grid-cols-1 md:grid-cols-2"
								: "grid-cols-1",
						)}
					>
						{months.map((mDate, idx) => (
							<CalendarMonth
								calendarClassName={classNames?.calendar}
								constraints={constraints}
								dayClassName={classNames?.day}
								daySizeClass={vStyles.daySize}
								focusedDate={focusedDate}
								hoveredDate={hoveredDate}
								key={`${mDate.getFullYear()}-${mDate.getMonth()}`}
								locale={locale}
								mode={mode}
								monthDate={mDate}
								monthLabels={monthLabels}
								onFocusMove={handleFocusMove}
								onHoverDay={setHoveredDate}
								onJumpMonthYear={(y, m) => {
									const jumped = makeLocalDate(y, m, 1);
									setViewMonth(addMonths(jumped, -idx));
									setFocusedDate(jumped);
								}}
								onNextMonth={() => setViewMonth((cur) => addMonths(cur, 1))}
								onPrevMonth={() => setViewMonth((cur) => addMonths(cur, -1))}
								onSelectDay={handleSelectDay}
								registerDayRef={registerDayRef}
								selectedDate={activeSingle}
								selectedRange={activeRange}
								showJumpControls={idx === 0}
								showNextNav={idx === resolvedMonths - 1}
								showPrevNav={idx === 0}
								today={today}
								weekdayLabels={weekdayLabels}
								weekStartsOn={weekStartsOn}
								years={years}
							/>
						))}
					</div>

					{rangeHint && (
						<p
							className="px-3.5 pb-2 text-xs font-medium text-rose-500 dark:text-rose-400"
							role="status"
						>
							{rangeHint}
						</p>
					)}

					{enableTime && (
						<TimeBar
							className={classNames?.timeBar}
							fallbackDate={effectiveRefDate}
							minuteStep={minuteStep}
							mode={mode}
							onRangeTimeChange={handleRangeTimeChange}
							onSingleTimeChange={handleSingleTimeChange}
							range={activeRange}
							showSeconds={showSeconds}
							singleDate={activeSingle}
							timeFormat={timeFormat}
						/>
					)}

					{resolvedApplyMode === "confirm" && (
						<div
							className={cn(
								"flex items-center justify-end gap-2 border-t border-slate-200/80 px-3.5 py-2.5 dark:border-white/10",
								classNames?.footer,
							)}
						>
							<button
								className="twdtp-focus rounded-lg border border-slate-200/90 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:border-white/12 dark:text-slate-300 dark:hover:bg-white/10"
								onClick={handleCancel}
								type="button"
							>
								Cancel
							</button>
							<button
								className="twdtp-focus twdtp-selected rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-opacity hover:opacity-90"
								onClick={handleApply}
								type="button"
							>
								Apply
							</button>
						</div>
					)}
				</div>
			</div>
		</section>
	);

	return (
		<section
			{...rest}
			aria-label={label ? undefined : (ariaLabel ?? "Date and time picker")}
			aria-labelledby={label ? labelId : undefined}
			className={cn(
				"relative inline-block max-w-full",
				className,
				classNames?.root,
			)}
			data-twdtp-mode={mode}
			data-twdtp-palette={palette}
			data-twdtp-root=""
			data-twdtp-shadow={resolvedShadow}
			data-twdtp-variant={variant}
			id={rootId}
			ref={rootRef}
			style={rootStyle}
		>
			<style
				// biome-ignore lint/security/noDangerouslySetInnerHtml: Static CSS variable utility tokens with zero user input.
				dangerouslySetInnerHTML={{ __html: DAY_TIME_PICKER_CSS }}
				id="tailwolf-day-time-picker-styles"
			/>

			{label && (
				<span
					className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
					id={labelId}
				>
					{label}
				</span>
			)}

			{!inline && (
				<div className="relative inline-flex max-w-full items-center">
					<button
						aria-controls={isOpen ? popoverId : undefined}
						aria-expanded={isOpen}
						aria-haspopup="dialog"
						aria-label={ariaLabel ?? defaultPlaceholder}
						className={cn(
							"twdtp-focus inline-flex min-w-[220px] max-w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50",
							vStyles.trigger,
							clearable && hasValue && !disabled && "pr-8",
							classNames?.trigger,
						)}
						disabled={disabled}
						onClick={() => setOpenState(!isOpen, false)}
						ref={triggerRef}
						type="button"
					>
						<CalendarIcon className="twdtp-accent" />
						<span
							className={cn(
								"truncate tabular-nums",
								!hasValue && "text-slate-400 dark:text-slate-500",
							)}
						>
							{formattedTriggerText || defaultPlaceholder}
						</span>
					</button>

					{clearable && hasValue && !disabled && (
						<button
							aria-label="Clear selected date"
							className="twdtp-focus absolute top-1/2 right-2 -translate-y-1/2 rounded-md p-0.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-slate-200"
							onClick={handleClear}
							type="button"
						>
							<ClearIcon className="h-3.5 w-3.5" />
						</button>
					)}
				</div>
			)}

			{isOpen && panel}
		</section>
	);
}
