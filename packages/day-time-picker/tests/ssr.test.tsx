import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { DayTimePicker, makeLocalDate } from "../src/index.js";

describe("@tailwolf-ui/day-time-picker SSR safety", () => {
  it("renders deterministic HTML via renderToString with zero hydration clock mismatch", () => {
    const htmlA = renderToString(
      <DayTimePicker
        enableTime
        inline
        locale="en-IN"
        mode="range"
        palette="saffron"
        shadow="glow"
        variant="glass"
      />,
    );
    const htmlB = renderToString(
      <DayTimePicker
        enableTime
        inline
        locale="en-IN"
        mode="range"
        palette="saffron"
        shadow="glow"
        variant="glass"
      />,
    );

    expect(htmlA).toBe(htmlB);
    expect(htmlA).toContain('role="grid"');
    expect(htmlA).toContain('data-twdtp-palette="saffron"');
    expect(htmlA).toContain('data-twdtp-shadow="glow"');
    expect(htmlA).toContain("Last 7 Days");
    expect(htmlA).toContain("Apply");

    const deterministicWithRef = renderToString(
      <DayTimePicker
        defaultRangeValue={{
          start: makeLocalDate(2026, 4, 10, 9, 30),
          end: makeLocalDate(2026, 4, 15, 17, 0),
        }}
        enableTime
        locale="en-US"
        mode="range"
        referenceDate={makeLocalDate(2026, 4, 15)}
      />,
    );
    expect(deterministicWithRef).toContain("May 10, 2026");
    expect(deterministicWithRef).toContain("May 15, 2026");
  });
});
