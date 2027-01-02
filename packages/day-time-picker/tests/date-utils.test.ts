import { describe, expect, it } from "vitest";
import {
  addDays,
  addMonths,
  buildMonthGrid,
  clampSameDayRange,
  cloneDate,
  compareDays,
  createDefaultPresets,
  diffDays,
  endOfDay,
  endOfMonth,
  formatAccessibleDay,
  formatDateDisplay,
  getDaysInMonth,
  getMonthLabels,
  getWeekdayLabels,
  indianFiscalYearPreset,
  isDateDisabled,
  isSameDay,
  makeLocalDate,
  setTimeParts,
  startOfDay,
  startOfMonth,
  toDateKey,
  validateRangeSelection,
} from "../src/index.js";

describe("DST-safe local date utilities & presets", () => {
  it("handles leap years, month rollovers, and day clamping safely", () => {
    expect(getDaysInMonth(2024, 1)).toBe(29);
    expect(getDaysInMonth(2026, 1)).toBe(28);
    expect(getDaysInMonth(2028, 1)).toBe(29);

    const jan31 = makeLocalDate(2024, 0, 31, 14, 30, 15);
    const febLeap = addMonths(jan31, 1);
    expect(toDateKey(febLeap)).toBe("2024-02-29");
    expect(febLeap.getHours()).toBe(14);
    expect(febLeap.getMinutes()).toBe(30);

    const prevDec = addMonths(makeLocalDate(2026, 0, 15), -1);
    expect(toDateKey(prevDec)).toBe("2025-12-15");

    const cloned = cloneDate(jan31);
    expect(cloned.getTime()).toBe(jan31.getTime());
    expect(cloned).not.toBe(jan31);

    expect(toDateKey(addDays(makeLocalDate(2026, 11, 31), 1))).toBe(
      "2027-01-01",
    );
    expect(startOfDay(jan31).getHours()).toBe(0);
    expect(endOfDay(jan31).getHours()).toBe(23);
    expect(endOfDay(jan31).getSeconds()).toBe(59);
    expect(toDateKey(startOfMonth(jan31))).toBe("2024-01-01");
    expect(toDateKey(endOfMonth(makeLocalDate(2024, 1, 10)))).toBe(
      "2024-02-29",
    );
  });

  it("compares days, computes DST-safe day diffs, and clamps time parts", () => {
    const a = makeLocalDate(2025, 4, 10);
    const b = makeLocalDate(2026, 4, 10);
    const c = makeLocalDate(2026, 5, 10);
    const d = makeLocalDate(2026, 5, 12);

    expect(compareDays(a, b)).toBe(-1);
    expect(compareDays(b, a)).toBe(1);
    expect(compareDays(b, c)).toBe(-1);
    expect(compareDays(c, b)).toBe(1);
    expect(compareDays(c, d)).toBe(-1);
    expect(compareDays(d, c)).toBe(1);
    expect(compareDays(d, d)).toBe(0);

    expect(isSameDay(null, a)).toBe(false);
    expect(isSameDay(a, undefined)).toBe(false);
    expect(isSameDay(d, makeLocalDate(2026, 5, 12, 22, 15))).toBe(true);
    expect(
      diffDays(makeLocalDate(2026, 2, 1), makeLocalDate(2026, 2, 31)),
    ).toBe(30);

    const clamped = setTimeParts(a, 99, -5, 75);
    expect(clamped.getHours()).toBe(23);
    expect(clamped.getMinutes()).toBe(0);
    expect(clamped.getSeconds()).toBe(59);
  });

  it("clamps same-day ranges so start <= end on both edges", () => {
    const morning = makeLocalDate(2026, 4, 15, 9, 0);
    const afternoon = makeLocalDate(2026, 4, 15, 17, 0);
    const nextDay = makeLocalDate(2026, 4, 16, 8, 0);

    expect(clampSameDayRange(morning, null, "start")).toEqual({
      start: morning,
      end: null,
    });
    expect(clampSameDayRange(morning, afternoon, "end")).toEqual({
      start: morning,
      end: afternoon,
    });
    expect(clampSameDayRange(afternoon, nextDay, "start")).toEqual({
      start: afternoon,
      end: nextDay,
    });

    const clampedEnd = clampSameDayRange(afternoon, morning, "start");
    expect(clampedEnd.end?.getHours()).toBe(17);

    const clampedStart = clampSameDayRange(afternoon, morning, "end");
    expect(clampedStart.start?.getHours()).toBe(9);
  });

  it("validates disabled dates, weekends, min/max range lengths, and allowDisabledInRange=false", () => {
    const blockedDay = makeLocalDate(2026, 4, 14);
    const constraints = {
      minDate: makeLocalDate(2026, 4, 5),
      maxDate: makeLocalDate(2026, 4, 25),
      disableWeekends: true,
      disabledDates: [blockedDay],
      minRangeDays: 3,
      maxRangeDays: 7,
      allowDisabledInRange: false,
    };

    expect(isDateDisabled(makeLocalDate(2026, 4, 4), constraints)).toBe(true);
    expect(isDateDisabled(makeLocalDate(2026, 4, 26), constraints)).toBe(true);
    expect(isDateDisabled(makeLocalDate(2026, 4, 9), constraints)).toBe(true); // Saturday
    expect(isDateDisabled(makeLocalDate(2026, 4, 10), constraints)).toBe(true); // Sunday
    expect(isDateDisabled(blockedDay, constraints)).toBe(true);
    expect(isDateDisabled(makeLocalDate(2026, 4, 12), constraints)).toBe(false);

    expect(
      isDateDisabled(makeLocalDate(2026, 4, 12), {
        disabledDates: (date) => date.getDate() === 12,
      }),
    ).toBe(true);

    expect(
      validateRangeSelection(
        makeLocalDate(2026, 4, 11),
        makeLocalDate(2026, 4, 12),
        constraints,
      ),
    ).toBe("Select at least 3 days");

    expect(
      validateRangeSelection(
        makeLocalDate(2026, 4, 11),
        makeLocalDate(2026, 4, 20),
        constraints,
      ),
    ).toBe("Select at most 7 days");

    expect(
      validateRangeSelection(
        makeLocalDate(2026, 4, 15),
        makeLocalDate(2026, 4, 11),
        constraints,
      ),
    ).toBe("Range cannot include unavailable dates");

    expect(
      validateRangeSelection(
        makeLocalDate(2026, 4, 11),
        makeLocalDate(2026, 4, 13),
        constraints,
      ),
    ).toBeNull();
  });

  it("builds 6x7 month grids for Sunday and Monday week starts and formats via native Intl", () => {
    const sunGrid = buildMonthGrid(2026, 4, 0);
    const monGrid = buildMonthGrid(2026, 4, 1);

    expect(sunGrid.length).toBe(6);
    expect(sunGrid[0]?.length).toBe(7);
    expect(sunGrid[0]?.[0]?.getDay()).toBe(0);
    expect(monGrid[0]?.[0]?.getDay()).toBe(1);

    expect(getWeekdayLabels("en-US", 0)[0]).toContain("Sun");
    expect(getWeekdayLabels("en-US", 1)[0]).toContain("Mon");
    expect(getMonthLabels("en-US").length).toBe(12);
    expect(getMonthLabels("de-DE")[0]).toBe("Januar");

    const sample = makeLocalDate(2026, 4, 15, 14, 30, 45);
    expect(formatDateDisplay(sample, "en-US", false, "12h")).toContain("2026");
    expect(formatDateDisplay(sample, "en-IN", true, "24h", true)).toContain(
      "14:30:45",
    );
    expect(formatAccessibleDay(sample, "en-US")).toContain("May");
  });

  it("creates all 6 built-in presets and Indian Fiscal Year preset across Apr–Mar boundary", () => {
    const refMay = makeLocalDate(2026, 4, 15);
    const presets = createDefaultPresets(refMay);
    expect(presets.length).toBe(6);

    const map = new Map(presets.map((p) => [p.id, p.getRange(refMay)]));
    expect(toDateKey(map.get("today")?.start as Date)).toBe("2026-05-15");
    expect(toDateKey(map.get("yesterday")?.start as Date)).toBe("2026-05-14");
    expect(toDateKey(map.get("last-7-days")?.start as Date)).toBe("2026-05-09");
    expect(toDateKey(map.get("last-30-days")?.start as Date)).toBe(
      "2026-04-16",
    );
    expect(toDateKey(map.get("this-month")?.start as Date)).toBe("2026-05-01");
    expect(toDateKey(map.get("this-month")?.end as Date)).toBe("2026-05-31");
    expect(toDateKey(map.get("last-month")?.start as Date)).toBe("2026-04-01");
    expect(toDateKey(map.get("last-month")?.end as Date)).toBe("2026-04-30");

    const fy = indianFiscalYearPreset("FY Custom");
    expect(fy.label).toBe("FY Custom");

    const fyAfterApr = fy.getRange(makeLocalDate(2026, 4, 15));
    expect(toDateKey(fyAfterApr.start as Date)).toBe("2026-04-01");
    expect(toDateKey(fyAfterApr.end as Date)).toBe("2027-03-31");

    const fyBeforeApr = indianFiscalYearPreset().getRange(
      makeLocalDate(2026, 1, 10),
    );
    expect(toDateKey(fyBeforeApr.start as Date)).toBe("2025-04-01");
    expect(toDateKey(fyBeforeApr.end as Date)).toBe("2026-03-31");
  });
});
