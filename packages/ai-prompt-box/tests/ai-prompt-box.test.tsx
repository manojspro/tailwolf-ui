import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createRef, useState } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
	AI_PROMPT_THEMES,
	AiPromptBox,
	type AiPromptCommand,
	claudePromptTheme,
} from "../src/index.js";

const SAMPLE_COMMANDS: readonly AiPromptCommand[] = [
	{
		id: "sum",
		name: "summarize",
		description: "Condense into bullets",
		badge: "Fast",
		insertText: "Summarize this clearly: ",
	},
	{
		id: "code",
		name: "code",
		description: "Generate TypeScript snippet",
	},
	{
		id: "table",
		name: "table",
	},
];

afterEach(() => {
	cleanup();
	window.localStorage.clear();
	vi.restoreAllMocks();
});

// Controlled mode + token counter without maxLength + auto-grow overflow
function ControlledHarness() {
	const [val, setVal] = useState("Hello world");
	return (
		<AiPromptBox
			maxHeightPx={80}
			onValueChange={setVal}
			showCounter
			value={val}
		/>
	);
}

describe("AiPromptBox core ergonomics, keyboard, streaming & SSR", () => {
	it("submits on Enter, ignores Shift+Enter and submitOnEnter=false, and guards IME composition", () => {
		const onSubmit = vi.fn();
		const { rerender } = render(
			<AiPromptBox defaultValue="Hello TailWolf" onSubmit={onSubmit} />,
		);

		const textarea = screen.getByRole("textbox", { name: "Prompt input" });

		// Shift+Enter does not submit
		fireEvent.keyDown(textarea, { key: "Enter", shiftKey: true });
		expect(onSubmit).not.toHaveBeenCalled();

		// IME composition (isComposing or keyCode 229) must not submit
		fireEvent.keyDown(textarea, { key: "Enter", isComposing: true });
		fireEvent.keyDown(textarea, { key: "Enter", keyCode: 229 });
		expect(onSubmit).not.toHaveBeenCalled();

		// Plain Enter submits and clears uncontrolled input
		fireEvent.keyDown(textarea, { key: "Enter" });
		expect(onSubmit).toHaveBeenCalledTimes(1);
		expect(onSubmit).toHaveBeenCalledWith({
			text: "Hello TailWolf",
			attachments: [],
		});
		expect((textarea as HTMLTextAreaElement).value).toBe("");

		// Empty submit is ignored
		fireEvent.keyDown(textarea, { key: "Enter" });
		expect(onSubmit).toHaveBeenCalledTimes(1);

		// Escape blurs when slash menu is closed
		textarea.focus();
		expect(document.activeElement).toBe(textarea);
		fireEvent.keyDown(textarea, { key: "Escape" });
		expect(document.activeElement).not.toBe(textarea);

		// submitOnEnter=false disables Enter submit, form submit button still works
		rerender(
			<AiPromptBox defaultValue="" onSubmit={onSubmit} submitOnEnter={false} />,
		);
		fireEvent.change(textarea, { target: { value: "Manual send" } });
		fireEvent.keyDown(textarea, { key: "Enter" });
		expect(onSubmit).toHaveBeenCalledTimes(1);

		fireEvent.click(screen.getByRole("button", { name: "Send prompt" }));
		expect(onSubmit).toHaveBeenCalledTimes(2);
	});

	it("morphs Send into Stop while streaming and respects disabled/submitting/error statuses", () => {
		const onStop = vi.fn();
		const onSubmit = vi.fn();
		const { rerender } = render(
			<AiPromptBox
				defaultValue="Still typing"
				onStop={onStop}
				onSubmit={onSubmit}
				status="streaming"
			/>,
		);

		const stopBtn = screen.getByRole("button", { name: "Stop generating" });
		fireEvent.click(stopBtn);
		expect(onStop).toHaveBeenCalledTimes(1);
		expect(screen.queryByRole("button", { name: "Send prompt" })).toBeNull();

		rerender(
			<AiPromptBox
				defaultValue="Waiting"
				onSubmit={onSubmit}
				status="submitting"
			/>,
		);
		const sendBtn = screen.getByRole("button", {
			name: "Send prompt",
		}) as HTMLButtonElement;
		expect(sendBtn.disabled).toBe(true);

		rerender(
			<AiPromptBox
				defaultValue="Blocked"
				errorMessage="Rate limit reached"
				status="error"
			/>,
		);
		expect(screen.getByRole("alert").textContent).toBe("Rate limit reached");
		expect(screen.getByRole("textbox").getAttribute("aria-invalid")).toBe(
			"true",
		);

		rerender(<AiPromptBox status="disabled" />);
		expect((screen.getByRole("textbox") as HTMLTextAreaElement).disabled).toBe(
			true,
		);
	});

	it("navigates, filters, selects, and dismisses /slash commands via keyboard and mouse", () => {
		const onCommandSelect = vi.fn();
		render(
			<AiPromptBox
				classNames={{ slashMenu: "custom-slash" }}
				commands={SAMPLE_COMMANDS}
				onCommandSelect={onCommandSelect}
			/>,
		);

		const textarea = screen.getByRole("textbox") as HTMLTextAreaElement;

		// Opening menu with "/"
		fireEvent.change(textarea, { target: { value: "/" } });
		expect(
			screen.getByRole("listbox", { name: "Slash commands" }),
		).toBeTruthy();
		expect(screen.getAllByRole("option")).toHaveLength(3);

		// ArrowDown wraps around, ArrowUp moves back, hover updates active index
		fireEvent.keyDown(textarea, { key: "ArrowDown" });
		fireEvent.keyDown(textarea, { key: "ArrowUp" });
		fireEvent.keyDown(textarea, { key: "ArrowUp" });
		const options = screen.getAllByRole("option");
		expect(options[2]?.getAttribute("aria-selected")).toBe("true");

		// Mouse hover + click selects command (default insertText -> "/code ")
		const codeOpt = options[1] as HTMLElement;
		fireEvent.mouseEnter(codeOpt);
		fireEvent.mouseDown(codeOpt);
		fireEvent.click(codeOpt);
		expect(onCommandSelect).toHaveBeenCalledWith(SAMPLE_COMMANDS[1]);
		expect(textarea.value).toBe("/code ");

		// Mid-sentence slash trigger with filter + Tab selection + custom insertText
		fireEvent.change(textarea, { target: { value: "Please /sum" } });
		expect(screen.getAllByRole("option")).toHaveLength(1);
		fireEvent.keyDown(textarea, { key: "Tab" });
		expect(textarea.value).toBe("Please Summarize this clearly: ");

		// Escape dismisses open slash menu
		fireEvent.change(textarea, { target: { value: "/ta" } });
		expect(screen.getByRole("listbox")).toBeTruthy();
		fireEvent.keyDown(textarea, { key: "Escape" });
		expect(screen.queryByRole("listbox")).toBeNull();
	});

	it("supports controlled mode, forwardRef, autoFocus, persistKey draft restore/clear, and counters", () => {
		window.localStorage.setItem("tw-draft-test", "Restored draft");
		const onSubmit = vi.fn();
		const ref = createRef<HTMLTextAreaElement>();

		const { unmount } = render(
			<AiPromptBox
				autoFocus
				footerHint="Enter to send"
				id="custom-prompt-id"
				leadingActions={<span data-testid="model-pill">Claude</span>}
				maxLength={500}
				onSubmit={onSubmit}
				persistKey="tw-draft-test"
				ref={ref}
				showCounter
			/>,
		);

		const textarea = screen.getByRole("textbox") as HTMLTextAreaElement;
		expect(ref.current).toBe(textarea);
		expect(document.activeElement).toBe(textarea);
		expect(textarea.value).toBe("Restored draft");
		expect(screen.getByText("14 / 500")).toBeTruthy();
		expect(screen.getByTestId("model-pill")).toBeTruthy();
		expect(screen.getByText("Enter to send")).toBeTruthy();

		// Submitting clears localStorage draft
		fireEvent.keyDown(textarea, { key: "Enter" });
		expect(window.localStorage.getItem("tw-draft-test")).toBeNull();
		unmount();

		render(<ControlledHarness />);
		const ctrlArea = screen.getByRole("textbox") as HTMLTextAreaElement;
		Object.defineProperty(ctrlArea, "scrollHeight", {
			configurable: true,
			value: 300,
		});
		fireEvent.change(ctrlArea, { target: { value: "Longer controlled text" } });
		expect(screen.getByText(/22 chars · ~6 tok/)).toBeTruthy();
		expect(ctrlArea.style.overflowY).toBe("auto");
	});

	it("renders all 6 themes, custom themePreset, and Next.js SSR renderToString cleanly", () => {
		for (const name of Object.keys(AI_PROMPT_THEMES) as Array<
			keyof typeof AI_PROMPT_THEMES
		>) {
			const { container, unmount } = render(<AiPromptBox theme={name} />);
			expect(
				container.querySelector("section")?.getAttribute("data-theme"),
			).toBe(name);
			unmount();
		}

		const { container } = render(
			<AiPromptBox
				className="extra-root"
				classNames={{ form: "extra-form", textarea: "extra-ta" }}
				enableAttachments={false}
				themePreset={claudePromptTheme}
			/>,
		);
		expect(container.querySelector("section")?.getAttribute("data-theme")).toBe(
			"claude",
		);
		expect(screen.queryByRole("button", { name: "Attach files" })).toBeNull();

		// SSR renderToString smoke check
		const html = renderToString(
			<AiPromptBox
				commands={SAMPLE_COMMANDS}
				defaultValue="Server rendered"
				persistKey="ssr-draft"
				showCounter
				theme="gemini"
			/>,
		);
		expect(html).toContain("Server rendered");
		expect(html).toContain('data-theme="gemini"');
	});
});
