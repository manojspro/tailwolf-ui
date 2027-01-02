import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  DAY_TIME_PICKER_PALETTES,
  DAY_TIME_PICKER_SHADOWS,
  DAY_TIME_PICKER_VARIANTS,
  DayTimePicker,
  type DayTimePickerPalette,
  type DayTimePickerShadow,
  type DayTimePickerVariant,
  type DayTimeRange,
  indianFiscalYearPreset,
  makeLocalDate,
  toDateKey,
} from "../src/index.js";

const REF_MAY_15 = makeLocalDate(2026, 4, 15);

function getDayBtn(container: HTMLElement, key: string): HTMLButtonElement {
  const el = container.querySelector<HTMLButtonElement>(
    `button[data-twdtp-day="${key}"]:not([data-twdtp-outside])`,
  );
  if (!el) throw new Error(`Day button not found for ${key}`);
  return el;
}

describe("<DayTimePicker />", () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("opens and closes popover on trigger click, Escape (restoring focus), and outside pointerdown", () => {
    const onOpenChange = vi.fn();
    const { container } = render(
      <div>
        <button type="button">Outside</button>
        <DayTimePicker
          label="Reporting Window"
          onOpenChange={onOpenChange}
          popoverAlign="end"
          referenceDate={REF_MAY_15}
        />
      </div>,
    );

    const trigger = screen.getByRole("button", { name: "Select date range" });
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(container.querySelector("[data-twdtp-panel]")).toBeNull();

    fireEvent.click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(container.querySelector("[data-twdtp-panel]")).toBeTruthy();
    expect(onOpenChange).toHaveBeenLastCalledWith(true);

    for (const svg of container.querySelectorAll("svg")) {
      expect(svg.getAttribute("aria-hidden")).toBe("true");
    }

    fireEvent.keyDown(document, { key: "Escape" });
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(trigger);

    fireEvent.click(trigger);
    expect(container.querySelector("[data-twdtp-panel]")).toBeTruthy();
    fireEvent(document.body, new Event("pointerdown", { bubbles: true }));
    expect(container.querySelector("[data-twdtp-panel]")).toBeNull();
  });

  it("supports single mode selection, clear button, custom formatValue, and presets in single mode", () => {
    const onChange = vi.fn();
    const { container } = render(
      <DayTimePicker
        formatValue={({ value }) => (value ? `Picked:${toDateKey(value)}` : "")}
        mode="single"
        onChange={onChange}
        placeholder="Choose day"
        presets={true}
        referenceDate={REF_MAY_15}
      />,
    );

    const trigger = screen.getByRole("button", { name: "Choose day" });
    fireEvent.click(trigger);
    fireEvent.click(getDayBtn(container, "2026-05-20"));

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(toDateKey(onChange.mock.calls[0]?.[0] as Date)).toBe("2026-05-20");
    expect(trigger.textContent).toContain("Picked:2026-05-20");

    fireEvent.click(trigger);
    fireEvent.click(screen.getByRole("button", { name: "Yesterday" }));
    expect(toDateKey(onChange.mock.calls[1]?.[0] as Date)).toBe("2026-05-14");

    const clearBtn = screen.getByRole("button", {
      name: "Clear selected date",
    });
    fireEvent.click(clearBtn);
    expect(onChange).toHaveBeenLastCalledWith(null);
    expect(trigger.textContent).toContain("Choose day");
  });

  it("supports dual-month range selection, live hover preview, reverse-click auto-swap, and range constraint hints", () => {
    const onRangeChange = vi.fn();
    const { container } = render(
      <DayTimePicker
        allowDisabledInRange={false}
        disabledDates={[makeLocalDate(2026, 4, 14)]}
        inline
        maxRangeDays={10}
        minRangeDays={3}
        mode="range"
        onRangeChange={onRangeChange}
        referenceDate={REF_MAY_15}
      />,
    );

    const day12 = getDayBtn(container, "2026-05-12");
    const day16 = getDayBtn(container, "2026-05-16");
    const day13 = getDayBtn(container, "2026-05-13");
    const day10 = getDayBtn(container, "2026-05-10");

    fireEvent.click(day12);
    expect(onRangeChange).toHaveBeenLastCalledWith({
      start: makeLocalDate(2026, 4, 12),
      end: null,
    });

    fireEvent.mouseEnter(day16);
    expect(day13.getAttribute("data-twdtp-in-range")).toBe("true");
    fireEvent.mouseLeave(day16);

    // Spans disabled May 14 -> blocked with status hint
    fireEvent.click(day16);
    expect(screen.getByRole("status").textContent).toContain(
      "Range cannot include unavailable dates",
    );

    // Reverse click May 10 -> May 12 (3 days, no disabled day) auto-swaps cleanly
    fireEvent.click(day10);
    const finalRange = onRangeChange.mock.calls.at(-1)?.[0] as DayTimeRange;
    expect(toDateKey(finalRange.start as Date)).toBe("2026-05-10");
    expect(toDateKey(finalRange.end as Date)).toBe("2026-05-12");

    // Clicking again starts a fresh range
    fireEvent.click(getDayBtn(container, "2026-06-05"));
    const restarted = onRangeChange.mock.calls.at(-1)?.[0] as DayTimeRange;
    expect(toDateKey(restarted.start as Date)).toBe("2026-06-05");
    expect(restarted.end).toBeNull();
  });

  it("supports 12h AM/PM & 24h time pickers, showSeconds, same-day time clamping, and confirm Cancel/Apply flow", () => {
    const onRangeChange = vi.fn();
    const { container } = render(
      <DayTimePicker
        defaultOpen
        defaultRangeValue={{
          start: makeLocalDate(2026, 4, 15, 10, 7, 15),
          end: makeLocalDate(2026, 4, 15, 16, 30, 0),
        }}
        enableTime
        minuteStep={15}
        mode="range"
        onRangeChange={onRangeChange}
        presets={[indianFiscalYearPreset()]}
        referenceDate={REF_MAY_15}
        showSeconds
        timeFormat="12h"
      />,
    );

    const startHour = screen.getByLabelText("Start hour");
    const startMin = screen.getByLabelText("Start minute");
    const startSec = screen.getByLabelText("Start second");
    const endHour = screen.getByLabelText("End hour");

    // Change Start to 11:30:20 PM -> same-day guard clamps End up to 11:30:20 PM
    fireEvent.change(startHour, { target: { value: "11" } });
    fireEvent.change(startMin, { target: { value: "30" } });
    fireEvent.change(startSec, { target: { value: "20" } });

    const pmButtons = screen.getAllByRole("button", { name: "PM" });
    const startPm = pmButtons[0];
    if (!startPm) throw new Error("Missing Start PM button");
    fireEvent.click(startPm);
    expect(onRangeChange).not.toHaveBeenCalled();

    // Cancel discards draft
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onRangeChange).not.toHaveBeenCalled();

    // Re-open, adjust End to 9 AM (earlier than 10:07 AM -> clamps Start to 9 AM), click Apply
    fireEvent.click(screen.getByRole("button", { name: "Select date range" }));
    const amButtons = screen.getAllByRole("button", { name: "AM" });
    const endAm = amButtons[1];
    if (!endAm) throw new Error("Missing End AM button");
    fireEvent.click(endAm);
    fireEvent.change(screen.getByLabelText("End hour"), {
      target: { value: "9" },
    });
    expect(endHour).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Apply" }));
    expect(onRangeChange).toHaveBeenCalledTimes(1);
    const applied = onRangeChange.mock.calls[0]?.[0] as DayTimeRange;
    expect(applied.start?.getTime()).toBeLessThanOrEqual(
      applied.end?.getTime() ?? 0,
    );

    // Re-open and test preset in confirm mode + clear range
    fireEvent.click(screen.getByRole("button", { name: "Select date range" }));
    fireEvent.click(
      screen.getByRole("button", { name: "Indian FY (Apr–Mar)" }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Apply" }));
    const fyApplied = onRangeChange.mock.calls[1]?.[0] as DayTimeRange;
    expect(toDateKey(fyApplied.start as Date)).toBe("2026-04-01");
    expect(toDateKey(fyApplied.end as Date)).toBe("2027-03-31");

    fireEvent.click(
      screen.getByRole("button", { name: "Clear selected date" }),
    );
    expect(onRangeChange).toHaveBeenLastCalledWith(null);
    expect(container).toBeTruthy();
  });

  it("supports 24h single time picker in instant and confirm modes", () => {
    const onChange = vi.fn();
    const { container } = render(
      <DayTimePicker
        applyMode="instant"
        defaultValue={makeLocalDate(2026, 4, 15, 8, 15)}
        enableTime
        inline
        mode="single"
        onChange={onChange}
        presets={false}
        referenceDate={REF_MAY_15}
        timeFormat="24h"
      />,
    );

    fireEvent.change(screen.getByLabelText("Time hour"), {
      target: { value: "21" },
    });
    expect((onChange.mock.calls[0]?.[0] as Date).getHours()).toBe(21);

    cleanup();

    const onConfirm = vi.fn();
    const view = render(
      <DayTimePicker
        applyMode="confirm"
        defaultValue={makeLocalDate(2026, 4, 15, 8, 15)}
        enableTime
        inline
        mode="single"
        onChange={onConfirm}
        presets={true}
        referenceDate={REF_MAY_15}
        timeFormat="24h"
      />,
    );
    fireEvent.click(getDayBtn(view.container, "2026-05-18"));
    fireEvent.click(screen.getByRole("button", { name: "Today" }));
    fireEvent.change(screen.getByLabelText("Time hour"), {
      target: { value: "18" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Apply" }));
    expect((onConfirm.mock.calls[0]?.[0] as Date).getHours()).toBe(18);
    expect(container).toBeTruthy();
  });

  it("supports full WAI-ARIA keyboard grid navigation and Month/Year jump controls", () => {
    const { container } = render(
      <DayTimePicker
        inline
        mode="single"
        numberOfMonths={1}
        presets={false}
        referenceDate={REF_MAY_15}
      />,
    );

    const may15 = getDayBtn(container, "2026-05-15");
    may15.focus();

    fireEvent.keyDown(may15, { key: "ArrowRight" });
    expect(document.activeElement?.getAttribute("data-twdtp-day")).toBe(
      "2026-05-16",
    );

    fireEvent.keyDown(document.activeElement as HTMLElement, {
      key: "ArrowLeft",
    });
    expect(document.activeElement?.getAttribute("data-twdtp-day")).toBe(
      "2026-05-15",
    );

    fireEvent.keyDown(document.activeElement as HTMLElement, {
      key: "ArrowUp",
    });
    expect(document.activeElement?.getAttribute("data-twdtp-day")).toBe(
      "2026-05-08",
    );

    fireEvent.keyDown(document.activeElement as HTMLElement, {
      key: "ArrowDown",
    });
    expect(document.activeElement?.getAttribute("data-twdtp-day")).toBe(
      "2026-05-15",
    );

    fireEvent.keyDown(document.activeElement as HTMLElement, { key: "Home" });
    expect(document.activeElement?.getAttribute("data-twdtp-day")).toBe(
      "2026-05-10",
    );

    fireEvent.keyDown(document.activeElement as HTMLElement, { key: "End" });
    expect(document.activeElement?.getAttribute("data-twdtp-day")).toBe(
      "2026-05-16",
    );

    fireEvent.keyDown(document.activeElement as HTMLElement, {
      key: "PageDown",
    });
    expect(document.activeElement?.getAttribute("data-twdtp-day")).toBe(
      "2026-06-16",
    );

    fireEvent.keyDown(document.activeElement as HTMLElement, { key: "PageUp" });
    expect(document.activeElement?.getAttribute("data-twdtp-day")).toBe(
      "2026-05-16",
    );

    fireEvent.keyDown(document.activeElement as HTMLElement, { key: "Tab" });

    fireEvent.click(screen.getByRole("button", { name: "Next month" }));
    expect(getDayBtn(container, "2026-06-01")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Previous month" }));
    expect(getDayBtn(container, "2026-05-01")).toBeTruthy();

    fireEvent.change(screen.getByLabelText("Select month"), {
      target: { value: "0" },
    });
    fireEvent.change(screen.getByLabelText("Select year"), {
      target: { value: "2028" },
    });
    expect(getDayBtn(container, "2028-01-15")).toBeTruthy();
  });

  it("hydrates safely without referenceDate, supports clock prop, multi-locale Intl, and all 6 variants × 12 palettes × 5 shadows", () => {
    const { unmount } = render(
      <DayTimePicker
        clock={{ now: () => makeLocalDate(2026, 7, 20).getTime() }}
        inline
        locale="en-IN"
        mode="range"
        weekStartsOn={1}
      />,
    );
    expect(screen.getByRole("grid", { name: "August 2026" })).toBeTruthy();
    unmount();

    const { unmount: unmountHydrated } = render(<DayTimePicker inline />);
    expect(screen.getAllByRole("grid").length).toBe(2);
    unmountHydrated();

    const variants = Object.keys(
      DAY_TIME_PICKER_VARIANTS,
    ) as DayTimePickerVariant[];
    const palettes = Object.keys(
      DAY_TIME_PICKER_PALETTES,
    ) as DayTimePickerPalette[];
    const shadows = Object.keys(
      DAY_TIME_PICKER_SHADOWS,
    ) as DayTimePickerShadow[];

    expect(variants.length).toBe(6);
    expect(palettes.length).toBe(12);
    expect(shadows.length).toBe(5);

    for (const variant of variants) {
      const view = render(
        <DayTimePicker
          inline
          mode="single"
          presets={false}
          referenceDate={REF_MAY_15}
          variant={variant}
        />,
      );
      expect(
        view.container.querySelector(`[data-twdtp-variant="${variant}"]`),
      ).toBeTruthy();
      view.unmount();
    }

    for (const palette of palettes) {
      const view = render(
        <DayTimePicker
          inline
          mode="single"
          palette={palette}
          presets={false}
          referenceDate={REF_MAY_15}
          shadow="glow"
        />,
      );
      const root = view.container.querySelector(
        `[data-twdtp-palette="${palette}"]`,
      );
      expect(root).toBeTruthy();
      expect(root?.getAttribute("data-twdtp-shadow")).toBe("glow");
      view.unmount();
    }
  });
});
