import "@testing-library/jest-dom/vitest";
import {
	act,
	cleanup,
	fireEvent,
	render,
	screen,
} from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
	AiThoughtBox,
	type AiThoughtStep,
	type AiThoughtTheme,
	claudeTheme,
} from "../src/index.js";

afterEach(() => {
	cleanup();
	vi.useRealTimers();
});

const SAMPLE_STEPS: readonly AiThoughtStep[] = [
	{
		id: "s1",
		label: "Searching documentation",
		detail: "Scanning Tailwind v4 setup guide",
		status: "done",
		badge: "3 docs",
	},
	{
		id: "s2",
		label: "Running type checker",
		status: "running",
		badge: "tsc",
	},
	{
		id: "s3",
		label: "Pending synthesis",
		status: "pending",
	},
	{
		id: "s4",
		label: "Rate limit fallback",
		status: "error",
	},
	{
		id: "s5",
		label: "Default status step",
	},
];

describe("AiThoughtBox", () => {
	it("renders all 6 themes and supports custom themePreset + classNames slots", () => {
		const themes: readonly AiThoughtTheme[] = [
			"minimal",
			"deepseek",
			"chatgpt",
			"claude",
			"gemini",
			"perplexity",
		];

		for (const theme of themes) {
			const { container, unmount } = render(
				<AiThoughtBox
					theme={theme}
					status="thinking"
					defaultOpen
					steps={[{ id: "only", label: "Checking web", badge: "Web" }]}
				>
					Reasoning in {theme} theme.
				</AiThoughtBox>,
			);

			const root = container.firstElementChild;
			expect(root).toHaveAttribute("data-theme", theme);
			expect(root).toHaveAttribute("data-status", "thinking");
			expect(root).toHaveAttribute("data-open", "true");

			if (theme === "perplexity") {
				expect(screen.getByText("1 step")).toBeInTheDocument();
			}
			unmount();
		}

		const { container } = render(
			<AiThoughtBox
				themePreset={claudeTheme}
				status="done"
				durationMs={2400}
				defaultOpen
				className="custom-outer"
				classNames={{
					root: "slot-root",
					trigger: "slot-trigger",
					content: "slot-content",
					body: "slot-body",
					stepList: "slot-step-list",
					step: "slot-step",
					timer: "slot-timer",
				}}
				title="Custom Header"
				steps={SAMPLE_STEPS}
			>
				Detailed trace
			</AiThoughtBox>,
		);

		expect(container.firstElementChild).toHaveClass(
			"custom-outer",
			"slot-root",
		);
		expect(screen.getByRole("button")).toHaveClass("slot-trigger");
		expect(screen.getByText("2.4s")).toHaveClass("slot-timer");
		expect(
			screen.getByText("Scanning Tailwind v4 setup guide"),
		).toBeInTheDocument();
	});

	it("toggles cleanly in uncontrolled mode and exposes accessible ARIA wiring", () => {
		render(
			<AiThoughtBox
				id="trace-1"
				status="done"
				durationMs={4200}
				ariaLabel="AI reasoning trace"
			>
				Checking edge cases first.
			</AiThoughtBox>,
		);

		const trigger = screen.getByRole("button", { name: /Thought for 4\.2s/i });
		expect(trigger).toHaveAttribute("type", "button");
		expect(trigger).toHaveAttribute("aria-expanded", "false");
		expect(trigger).toHaveAttribute("aria-controls", "trace-1-panel");

		const hiddenPanel = document.getElementById("trace-1-panel");
		expect(hiddenPanel).toHaveAttribute("aria-hidden", "true");

		fireEvent.click(trigger);

		expect(trigger).toHaveAttribute("aria-expanded", "true");
		const visibleRegion = screen.getByRole("region", {
			name: "AI reasoning trace",
		});
		expect(visibleRegion).toHaveAttribute("aria-hidden", "false");
		expect(screen.getByText("Checking edge cases first.")).toBeInTheDocument();
	});

	it("supports controlled open state and custom title builder function", () => {
		const onOpenChange = vi.fn();
		const { rerender } = render(
			<AiThoughtBox
				open={false}
				onOpenChange={onOpenChange}
				status="done"
				durationMs={1500}
				steps={SAMPLE_STEPS}
				title={({ formattedDuration, stepCount, isOpen }) =>
					`${isOpen ? "Hide" : "Show"} ${stepCount} steps (${formattedDuration})`
				}
			>
				Controlled content
			</AiThoughtBox>,
		);

		const trigger = screen.getByRole("button", {
			name: /Show 5 steps \(1\.5s\)/i,
		});
		fireEvent.click(trigger);
		expect(onOpenChange).toHaveBeenCalledWith(true);
		expect(trigger).toHaveAttribute("aria-expanded", "false");

		rerender(
			<AiThoughtBox
				open
				onOpenChange={onOpenChange}
				status="done"
				durationMs={1500}
				steps={SAMPLE_STEPS}
				title={({ formattedDuration, stepCount, isOpen }) =>
					`${isOpen ? "Hide" : "Show"} ${stepCount} steps (${formattedDuration})`
				}
			>
				Controlled content
			</AiThoughtBox>,
		);
		expect(
			screen.getByRole("button", { name: /Hide 5 steps \(1\.5s\)/i }),
		).toHaveAttribute("aria-expanded", "true");
	});

	it("handles autoOpenOnThinking, live stopwatch, and delayed autoCollapseOnDone", () => {
		vi.useFakeTimers();
		let now = 0;
		const clock = { now: () => now };
		const onOpenChange = vi.fn();

		const { rerender } = render(
			<AiThoughtBox
				status="idle"
				clock={clock}
				autoOpenOnThinking
				autoCollapseOnDone
				autoCollapseDelayMs={300}
				onOpenChange={onOpenChange}
			>
				Streaming thought tokens...
			</AiThoughtBox>,
		);

		const trigger = screen.getByRole("button");
		expect(trigger).toHaveTextContent("Ready to reason");
		expect(trigger).toHaveAttribute("aria-expanded", "false");

		rerender(
			<AiThoughtBox
				status="thinking"
				clock={clock}
				autoOpenOnThinking
				autoCollapseOnDone
				autoCollapseDelayMs={300}
				onOpenChange={onOpenChange}
			>
				Streaming thought tokens...
			</AiThoughtBox>,
		);

		expect(trigger).toHaveAttribute("aria-expanded", "true");
		expect(onOpenChange).toHaveBeenLastCalledWith(true);

		act(() => {
			now += 1200;
			vi.advanceTimersByTime(1200);
		});
		expect(screen.getByText("1.2s")).toBeInTheDocument();

		rerender(
			<AiThoughtBox
				status="done"
				clock={clock}
				autoOpenOnThinking
				autoCollapseOnDone
				autoCollapseDelayMs={300}
				onOpenChange={onOpenChange}
			>
				Streaming thought tokens...
			</AiThoughtBox>,
		);

		expect(trigger).toHaveTextContent("Thought for 1.2s");
		expect(trigger).toHaveAttribute("aria-expanded", "true");

		act(() => {
			vi.advanceTimersByTime(300);
		});
		expect(trigger).toHaveAttribute("aria-expanded", "false");
		expect(onOpenChange).toHaveBeenLastCalledWith(false);
	});

	it("supports immediate autoCollapseOnDone, error/idle states, empty content, and unmountOnCollapse", () => {
		const { rerender } = render(
			<AiThoughtBox
				status="thinking"
				defaultOpen
				autoCollapseOnDone
				unmountOnCollapse
			>
				Heavy 300-line trace
			</AiThoughtBox>,
		);
		expect(screen.getByText("Heavy 300-line trace")).toBeInTheDocument();

		rerender(
			<AiThoughtBox
				status="done"
				defaultOpen
				autoCollapseOnDone
				unmountOnCollapse
				showTimer={false}
			>
				Heavy 300-line trace
			</AiThoughtBox>,
		);
		expect(screen.queryByText("Heavy 300-line trace")).not.toBeInTheDocument();
		expect(screen.getByRole("button")).toHaveTextContent("Thought process");

		rerender(<AiThoughtBox status="error" />);
		const emptyTrigger = screen.getByRole("button");
		expect(emptyTrigger).toBeDisabled();
		expect(emptyTrigger).toHaveTextContent("Reasoning interrupted");
		fireEvent.click(emptyTrigger);
		expect(screen.queryByRole("region")).not.toBeInTheDocument();
	});

	it("renders deterministically on the server with renderToString (Next.js SSR-safe)", () => {
		const html = renderToString(
			<AiThoughtBox
				theme="perplexity"
				status="thinking"
				defaultOpen
				steps={SAMPLE_STEPS.slice(0, 2)}
			>
				Server-rendered reasoning preview.
			</AiThoughtBox>,
		);

		expect(html).toContain('data-theme="perplexity"');
		expect(html).toContain("Thinking...");
		expect(html).toContain("0.0s");
		expect(html).toContain("2 steps");
		expect(html).toContain("Server-rendered reasoning preview.");
	});
});
