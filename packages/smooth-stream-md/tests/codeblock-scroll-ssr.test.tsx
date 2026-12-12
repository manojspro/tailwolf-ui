import {
	act,
	cleanup,
	fireEvent,
	render,
	screen,
} from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SmoothStreamMD, useSmartAutoScroll } from "../src/index.js";

afterEach(() => {
	cleanup();
	vi.useRealTimers();
	vi.restoreAllMocks();
});

describe("DefaultCodeBlock copy button", () => {
	it("copies code via navigator.clipboard and resets copied state after timeout", async () => {
		vi.useFakeTimers();
		const writeText = vi.fn().mockResolvedValue(undefined);
		Object.defineProperty(navigator, "clipboard", {
			configurable: true,
			value: { writeText },
		});

		render(
			<SmoothStreamMD
				content={"```tsx\nconst a = 42;\n```"}
				copyLabels={{ copy: "Copy code", copied: "Copied!" }}
			/>,
		);

		const btn = screen.getByRole("button", { name: "Copy code tsx code" });
		await act(async () => {
			fireEvent.click(btn);
			await Promise.resolve();
		});

		expect(writeText).toHaveBeenCalledWith("const a = 42;");
		expect(btn.textContent).toContain("Copied!");

		act(() => {
			vi.advanceTimersByTime(1900);
		});
		expect(btn.textContent).toContain("Copy code");
	});

	it("falls back to document.execCommand when clipboard API rejects", async () => {
		const writeText = vi.fn().mockRejectedValue(new Error("Denied"));
		Object.defineProperty(navigator, "clipboard", {
			configurable: true,
			value: { writeText },
		});
		const execMock = vi.fn().mockReturnValue(true);
		Object.defineProperty(document, "execCommand", {
			configurable: true,
			value: execMock,
		});

		render(<SmoothStreamMD content={"```\nplain text\n```"} />);

		const btn = screen.getByRole("button", { name: "Copy text code" });
		await act(async () => {
			fireEvent.click(btn);
			await Promise.resolve();
		});

		expect(execMock).toHaveBeenCalledWith("copy");
		expect(btn.textContent).toContain("Copied");
	});
});

function ScrollHarness({
	content,
	enabled = true,
}: {
	readonly content: string;
	readonly enabled?: boolean;
}) {
	const { containerRef, isAtBottom, scrollToBottom } = useSmartAutoScroll({
		trigger: content,
		enabled,
		thresholdPx: 40,
	});
	return (
		<div>
			<div data-testid="scroll-box" ref={containerRef}>
				{content}
			</div>
			<span data-testid="pinned">{String(isAtBottom)}</span>
			<button onClick={() => scrollToBottom("auto")} type="button">
				Jump
			</button>
		</div>
	);
}

describe("useSmartAutoScroll", () => {
	it("auto-follows while pinned at bottom, pauses on manual scroll up, and resumes via scrollToBottom", () => {
		const { rerender } = render(<ScrollHarness content="Line 1" />);
		const box = screen.getByTestId("scroll-box");

		let scrollHeight = 500;
		const clientHeight = 200;
		let scrollTop = 300;

		Object.defineProperty(box, "scrollHeight", {
			configurable: true,
			get: () => scrollHeight,
		});
		Object.defineProperty(box, "clientHeight", {
			configurable: true,
			get: () => clientHeight,
		});
		Object.defineProperty(box, "scrollTop", {
			configurable: true,
			get: () => scrollTop,
			set: (val: number) => {
				scrollTop = val;
			},
		});

		// Streaming more content while pinned updates scrollTop to scrollHeight
		scrollHeight = 650;
		rerender(<ScrollHarness content="Line 1\nLine 2" />);
		expect(scrollTop).toBe(650);
		expect(screen.getByTestId("pinned").textContent).toBe("true");

		// User scrolls up manually (distance from bottom = 650 - 100 - 200 = 350 > 40)
		scrollTop = 100;
		fireEvent.scroll(box);
		expect(screen.getByTestId("pinned").textContent).toBe("false");

		// New streaming tokens must NOT yank user back down
		scrollHeight = 800;
		rerender(<ScrollHarness content="Line 1\nLine 2\nLine 3" />);
		expect(scrollTop).toBe(100);

		// Clicking Jump re-pins and scrolls to bottom
		fireEvent.click(screen.getByRole("button", { name: "Jump" }));
		expect(screen.getByTestId("pinned").textContent).toBe("true");
		expect(scrollTop).toBe(800);
	});
});

describe("SSR & Next.js App Router safety", () => {
	it("renders cleanly via react-dom/server renderToString in both static and streaming modes", () => {
		const htmlStatic = renderToString(
			<SmoothStreamMD
				content={"# SSR Ready\n\n```ts\nconst x = 1;\n```"}
				theme="gemini"
			/>,
		);
		expect(htmlStatic).toContain("SSR Ready");
		expect(htmlStatic).toContain('data-theme="gemini"');
		expect(htmlStatic).toContain('data-streaming="false"');

		const htmlStreaming = renderToString(
			<SmoothStreamMD
				content="Thinking done, streaming **now"
				isStreaming
				theme="perplexity"
			/>,
		);
		expect(htmlStreaming).toMatch(/<strong[^>]*>now<\/strong>/);
		expect(htmlStreaming).toContain("data-tailwolf-cursor");
	});
});
