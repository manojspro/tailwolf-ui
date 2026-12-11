import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
	AI_THOUGHT_THEMES,
	type AiThoughtStatus,
	chatgptTheme,
	claudeTheme,
	cn,
	deepseekTheme,
	formatDuration,
	geminiTheme,
	minimalTheme,
	perplexityTheme,
	useThoughtTimer,
} from "../src/index.js";

afterEach(() => {
	vi.useRealTimers();
});

describe("cn and theme presets", () => {
	it("joins only truthy class names", () => {
		expect(cn("a", false, null, undefined, "", "b c")).toBe("a b c");
	});

	it("exports all 6 distinct AI-inspired themes", () => {
		expect(AI_THOUGHT_THEMES.minimal).toBe(minimalTheme);
		expect(AI_THOUGHT_THEMES.deepseek).toBe(deepseekTheme);
		expect(AI_THOUGHT_THEMES.chatgpt).toBe(chatgptTheme);
		expect(AI_THOUGHT_THEMES.claude).toBe(claudeTheme);
		expect(AI_THOUGHT_THEMES.gemini).toBe(geminiTheme);
		expect(AI_THOUGHT_THEMES.perplexity).toBe(perplexityTheme);

		for (const [key, preset] of Object.entries(AI_THOUGHT_THEMES)) {
			expect(preset.id).toBe(key);
			expect(preset.root.length).toBeGreaterThan(0);
			expect(preset.trigger.length).toBeGreaterThan(0);
		}
	});
});

describe("formatDuration", () => {
	it("formats sub-minute and multi-minute durations cleanly", () => {
		expect(formatDuration(0)).toBe("0.0s");
		expect(formatDuration(4200)).toBe("4.2s");
		expect(formatDuration(59900)).toBe("59.9s");
		expect(formatDuration(60000)).toBe("1m 0s");
		expect(formatDuration(125400)).toBe("2m 5s");
	});

	it("clamps negative and non-finite inputs safely to 0.0s", () => {
		expect(formatDuration(-500)).toBe("0.0s");
		expect(formatDuration(Number.NaN)).toBe("0.0s");
		expect(formatDuration(Number.POSITIVE_INFINITY)).toBe("0.0s");
	});
});

describe("useThoughtTimer", () => {
	it("ticks deterministically while thinking, freezes on done, and resets on idle", () => {
		vi.useFakeTimers();
		let now = 1000;
		const clock = { now: () => now };

		const { result, rerender } = renderHook(
			({ status }: { status: AiThoughtStatus }) =>
				useThoughtTimer({ status, clock, intervalMs: 100 }),
			{ initialProps: { status: "idle" as AiThoughtStatus } },
		);

		expect(result.current).toBe(0);

		rerender({ status: "thinking" });
		act(() => {
			now += 350;
			vi.advanceTimersByTime(350);
		});
		expect(result.current).toBe(350);

		now += 150;
		rerender({ status: "done" });
		expect(result.current).toBe(500);

		act(() => {
			now += 1000;
			vi.advanceTimersByTime(1000);
		});
		expect(result.current).toBe(500);

		rerender({ status: "idle" });
		expect(result.current).toBe(0);
	});

	it("respects controlled durationMs and disables ticking when autoTimer is false", () => {
		vi.useFakeTimers();
		const controlled = renderHook(
			({ durationMs }: { durationMs: number }) =>
				useThoughtTimer({ status: "thinking", durationMs }),
			{ initialProps: { durationMs: 4200 } },
		);
		expect(controlled.result.current).toBe(4200);

		controlled.rerender({ durationMs: Number.NaN });
		expect(controlled.result.current).toBe(0);

		const disabled = renderHook(() =>
			useThoughtTimer({ status: "thinking", autoTimer: false }),
		);
		act(() => {
			vi.advanceTimersByTime(500);
		});
		expect(disabled.result.current).toBe(0);
	});
});
