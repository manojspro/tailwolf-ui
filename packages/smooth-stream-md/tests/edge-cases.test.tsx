import {
	act,
	cleanup,
	fireEvent,
	render,
	screen,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
	parseInlineMarkdown,
	parseMarkdownBlock,
	repairStreamingMarkdown,
	SmoothStreamMD,
	useSmartAutoScroll,
} from "../src/index.js";

afterEach(() => {
	cleanup();
	vi.useRealTimers();
	vi.restoreAllMocks();
});

function UnattachedScrollHarness({
	enabled,
	attachRef,
	trigger,
}: {
	readonly enabled: boolean;
	readonly attachRef: boolean;
	readonly trigger: string;
}) {
	const { containerRef, isAtBottom, scrollToBottom } = useSmartAutoScroll({
		trigger,
		enabled,
	});
	return (
		<div>
			<div data-testid="box" ref={attachRef ? containerRef : undefined}>
				{trigger}
			</div>
			<span data-testid="status">{String(isAtBottom)}</span>
			<button onClick={() => scrollToBottom()} type="button">
				SmoothJump
			</button>
		</div>
	);
}

describe("branch & edge-case coverage", () => {
	it("covers useSmartAutoScroll when disabled, unattached, and with native scrollTo", () => {
		// Unattached ref + disabled
		const { rerender } = render(
			<UnattachedScrollHarness attachRef={false} enabled={false} trigger="a" />,
		);
		fireEvent.click(screen.getByRole("button", { name: "SmoothJump" }));
		expect(screen.getByTestId("status").textContent).toBe("true");

		// Attached ref with native scrollTo mocked
		rerender(<UnattachedScrollHarness attachRef enabled trigger="ab" />);
		const box = screen.getByTestId("box");
		const scrollToMock = vi.fn();
		Object.defineProperty(box, "scrollTo", {
			configurable: true,
			value: scrollToMock,
		});
		Object.defineProperty(box, "scrollHeight", {
			configurable: true,
			value: 420,
		});

		fireEvent.click(screen.getByRole("button", { name: "SmoothJump" }));
		expect(scrollToMock).toHaveBeenCalledWith({
			top: 420,
			behavior: "smooth",
		});
	});

	it("covers DefaultCodeBlock rapid double-copy, unmount cleanup, custom className, and failed copy", async () => {
		vi.useFakeTimers();
		const writeText = vi.fn().mockResolvedValue(undefined);
		Object.defineProperty(navigator, "clipboard", {
			configurable: true,
			value: { writeText },
		});

		const { unmount } = render(
			<SmoothStreamMD
				classNames={{ codeBlock: "custom-code-frame" }}
				content={"```js\nconst v = 1;\n```"}
			/>,
		);
		const btn = screen.getByRole("button", { name: "Copy js code" });

		// Rapid double click resets existing timeout; unmount clears active timeout
		await act(async () => {
			fireEvent.click(btn);
			await Promise.resolve();
			fireEvent.click(btn);
			await Promise.resolve();
		});
		expect(btn.textContent).toContain("Copied");
		unmount();

		// Both clipboard API and legacy execCommand fail cleanly
		Object.defineProperty(navigator, "clipboard", {
			configurable: true,
			value: undefined,
		});
		Object.defineProperty(document, "execCommand", {
			configurable: true,
			value: vi.fn().mockImplementation(() => {
				throw new Error("Blocked");
			}),
		});

		render(<SmoothStreamMD content={"```py\nprint(1)\n```"} />);
		const pyBtn = screen.getByRole("button", { name: "Copy py code" });
		await act(async () => {
			fireEvent.click(pyBtn);
			await Promise.resolve();
		});
		expect(pyBtn.textContent).toContain("Copy");
	});

	it("covers partial table alignments, underscore edges, and malformed static Markdown", () => {
		// Partial table alignments (:---:, ---:, :---)
		expect(repairStreamingMarkdown("| L | C | R |\n| :- | :-: | -: |")).toBe(
			"| L | C | R |\n| :--- | :---: | ---: |",
		);

		// Leading/trailing underscores and pure separator line skip
		expect(repairStreamingMarkdown("_italic start")).toBe("_italic start_");
		expect(repairStreamingMarkdown("| --- | --- |")).toBe("| --- | --- |");

		// Static parser edge cases (empty heading, blockquote break, unclosed inline markers, escaped brackets)
		const blocks = parseMarkdownBlock(
			"#\n> Quote line\nAfter quote\n- item 1\n  nested text\nNext para",
		);
		expect(blocks.some((b) => b.type === "heading" && b.text === "")).toBe(
			true,
		);
		expect(blocks.some((b) => b.type === "blockquote")).toBe(true);
		expect(blocks.some((b) => b.type === "list")).toBe(true);

		const tokens = parseInlineMarkdown(
			"`unclosed [a \\[b\\]](/x\\(1\\)) ![no-close **unclosed ~~unclosed * spaced * a_b_c",
		);
		expect(tokens.some((t) => t.type === "link")).toBe(true);
		expect(tokens.some((t) => t.type === "text")).toBe(true);
	});
});
