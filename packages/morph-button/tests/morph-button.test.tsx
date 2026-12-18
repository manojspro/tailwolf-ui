import {
	act,
	cleanup,
	fireEvent,
	render,
	screen,
} from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
	copyToClipboard,
	glowMorphVariant,
	MORPH_BUTTON_VARIANTS,
	MorphButton,
	type MorphButtonSize,
	type MorphButtonVariant,
} from "../src/index.js";

afterEach(() => {
	cleanup();
	vi.useRealTimers();
	vi.restoreAllMocks();
});

describe("<MorphButton/> core & Auto-Promise mode", () => {
	it("renders defaults safely with forwardRef and type='button'", () => {
		const ref = createRef<HTMLButtonElement>();
		render(<MorphButton ref={ref}>Save</MorphButton>);
		const btn = screen.getByRole("button", { name: "Save" });
		expect(ref.current).toBe(btn);
		expect(btn.getAttribute("type")).toBe("button");
		expect(btn.getAttribute("data-status")).toBe("idle");
		expect(btn.getAttribute("data-variant")).toBe("solid");
		expect(btn.getAttribute("aria-busy")).toBe("false");
	});

	it("auto-handles async resolve, blocks double-clicks, and resets to idle", async () => {
		vi.useFakeTimers();
		let resolveTask: (() => void) | undefined;
		const onClick = vi.fn(
			() =>
				new Promise<void>((resolve) => {
					resolveTask = resolve;
				}),
		);
		const onStatusChange = vi.fn();

		render(
			<MorphButton
				onClick={onClick}
				onStatusChange={onStatusChange}
				resetDelayMs={1500}
			>
				Save
			</MorphButton>,
		);

		const btn = screen.getByRole("button");
		fireEvent.click(btn);
		fireEvent.click(btn);

		expect(onClick).toHaveBeenCalledTimes(1);
		expect(btn.getAttribute("data-status")).toBe("loading");
		expect(btn.getAttribute("aria-busy")).toBe("true");
		expect(btn.textContent).toContain("Working...");

		await act(async () => {
			resolveTask?.();
			await Promise.resolve();
		});

		expect(btn.getAttribute("data-status")).toBe("success");
		expect(btn.textContent).toContain("Done");

		act(() => {
			vi.advanceTimersByTime(1500);
		});
		expect(btn.getAttribute("data-status")).toBe("idle");
		expect(onStatusChange).toHaveBeenCalledWith("loading");
		expect(onStatusChange).toHaveBeenCalledWith("success");
		expect(onStatusChange).toHaveBeenCalledWith("idle");
	});

	it("auto-handles async rejection and synchronous throw", async () => {
		vi.useFakeTimers();
		const onError = vi.fn();
		const boom = new Error("Network down");

		render(
			<MorphButton
				onClick={() => Promise.reject(boom)}
				onError={onError}
				resetDelayMs={1000}
			>
				Pay
			</MorphButton>,
		);

		const btn = screen.getByRole("button");
		await act(async () => {
			fireEvent.click(btn);
			await Promise.resolve();
		});

		expect(onError).toHaveBeenCalledWith(boom);
		expect(btn.getAttribute("data-status")).toBe("error");
		expect(btn.textContent).toContain("Failed");

		act(() => {
			vi.advanceTimersByTime(1000);
		});
		expect(btn.getAttribute("data-status")).toBe("idle");

		cleanup();
		const syncErr = new Error("Sync boom");
		const onSyncError = vi.fn();
		render(
			<MorphButton
				onClick={() => {
					throw syncErr;
				}}
				onError={onSyncError}
			>
				Sync
			</MorphButton>,
		);
		fireEvent.click(screen.getByRole("button"));
		expect(onSyncError).toHaveBeenCalledWith(syncErr);
		expect(screen.getByRole("button").getAttribute("data-status")).toBe(
			"error",
		);
	});

	it("handles synchronous non-Promise onClick and disabled state cleanly", () => {
		const onClick = vi.fn();
		const { rerender } = render(
			<MorphButton onClick={onClick}>Click me</MorphButton>,
		);
		fireEvent.click(screen.getByRole("button"));
		expect(onClick).toHaveBeenCalledTimes(1);
		expect(screen.getByRole("button").getAttribute("data-status")).toBe("idle");

		rerender(
			<MorphButton disabled onClick={onClick}>
				Click me
			</MorphButton>,
		);
		fireEvent.click(screen.getByRole("button"));
		expect(onClick).toHaveBeenCalledTimes(1);
	});

	it("ignores late Promise resolution after unmount", async () => {
		let resolveTask: (() => void) | undefined;
		const onStatusChange = vi.fn();
		const { unmount } = render(
			<MorphButton
				onClick={() =>
					new Promise<void>((resolve) => {
						resolveTask = resolve;
					})
				}
				onStatusChange={onStatusChange}
			>
				Save
			</MorphButton>,
		);
		fireEvent.click(screen.getByRole("button"));
		unmount();
		await act(async () => {
			resolveTask?.();
			await Promise.resolve();
		});
		expect(onStatusChange).toHaveBeenCalledTimes(1);
	});
});

describe("<MorphButton/> 5-Second Undo Rescue mode", () => {
	it("counts down, cancels on second click via onUndo, and returns to idle", () => {
		vi.useFakeTimers();
		const onUndo = vi.fn();
		const onCommit = vi.fn();

		render(
			<MorphButton
				onCommit={onCommit}
				onUndo={onUndo}
				undoDurationMs={5000}
				variant="danger"
			>
				Delete Project
			</MorphButton>,
		);

		const btn = screen.getByRole("button");
		fireEvent.click(btn);
		expect(btn.getAttribute("data-status")).toBe("undo");
		expect(btn.textContent).toContain("Undo (5s)");

		act(() => {
			vi.advanceTimersByTime(2000);
		});
		expect(btn.textContent).toContain("Undo (3s)");

		fireEvent.click(btn);
		expect(onUndo).toHaveBeenCalledTimes(1);
		expect(onCommit).not.toHaveBeenCalled();
		expect(btn.getAttribute("data-status")).toBe("idle");
	});

	it("commits sync and async onCommit when countdown expires", async () => {
		vi.useFakeTimers();
		const onCommit = vi.fn();

		render(
			<MorphButton
				onCommit={onCommit}
				resetDelayMs={1000}
				undoDurationMs={3000}
			>
				Delete
			</MorphButton>,
		);

		const btn = screen.getByRole("button");
		fireEvent.click(btn);
		act(() => {
			vi.advanceTimersByTime(3000);
		});
		expect(onCommit).toHaveBeenCalledTimes(1);
		expect(btn.getAttribute("data-status")).toBe("success");

		cleanup();
		let resolveCommit: (() => void) | undefined;
		const asyncCommit = vi.fn(
			() =>
				new Promise<void>((resolve) => {
					resolveCommit = resolve;
				}),
		);
		render(
			<MorphButton onCommit={asyncCommit} undoDurationMs={2000}>
				Archive
			</MorphButton>,
		);
		const btn2 = screen.getByRole("button");
		fireEvent.click(btn2);
		act(() => {
			vi.advanceTimersByTime(2000);
		});
		expect(btn2.getAttribute("data-status")).toBe("loading");

		await act(async () => {
			resolveCommit?.();
			await Promise.resolve();
		});
		expect(btn2.getAttribute("data-status")).toBe("success");
	});

	it("handles throwing onCommit and respects commitOnUnmount", () => {
		vi.useFakeTimers();
		const onError = vi.fn();
		const err = new Error("Delete failed");

		render(
			<MorphButton
				onCommit={() => {
					throw err;
				}}
				onError={onError}
				undoDurationMs={1000}
			>
				Delete
			</MorphButton>,
		);
		fireEvent.click(screen.getByRole("button"));
		act(() => {
			vi.advanceTimersByTime(1000);
		});
		expect(onError).toHaveBeenCalledWith(err);
		expect(screen.getByRole("button").getAttribute("data-status")).toBe(
			"error",
		);

		cleanup();
		const safeCommit = vi.fn();
		const { unmount: unmountSafe } = render(
			<MorphButton onCommit={safeCommit} undoDurationMs={5000}>
				Safe
			</MorphButton>,
		);
		fireEvent.click(screen.getByRole("button"));
		unmountSafe();
		expect(safeCommit).not.toHaveBeenCalled();

		const optInCommit = vi.fn();
		const { unmount: unmountOptIn } = render(
			<MorphButton commitOnUnmount onCommit={optInCommit} undoDurationMs={5000}>
				OptIn
			</MorphButton>,
		);
		fireEvent.click(screen.getByRole("button"));
		unmountOptIn();
		expect(optInCommit).toHaveBeenCalledTimes(1);
	});
});

describe("<MorphButton/> 1-Prop Copy-to-Clipboard mode", () => {
	it("copies via navigator.clipboard and morphs to Copied!", async () => {
		vi.useFakeTimers();
		const writeText = vi.fn().mockResolvedValue(undefined);
		Object.defineProperty(navigator, "clipboard", {
			configurable: true,
			value: { writeText },
		});
		const onCopy = vi.fn();

		render(
			<MorphButton
				copyText={() => "pnpm add @tailwolf-ui/morph-button"}
				onCopy={onCopy}
				resetDelayMs={1000}
			>
				Copy
			</MorphButton>,
		);

		const btn = screen.getByRole("button");
		await act(async () => {
			fireEvent.click(btn);
			await Promise.resolve();
		});

		expect(writeText).toHaveBeenCalledWith(
			"pnpm add @tailwolf-ui/morph-button",
		);
		expect(onCopy).toHaveBeenCalledWith("pnpm add @tailwolf-ui/morph-button");
		expect(btn.getAttribute("data-status")).toBe("success");
		expect(btn.textContent).toContain("Copied!");

		act(() => {
			vi.advanceTimersByTime(1000);
		});
		expect(btn.getAttribute("data-status")).toBe("idle");
	});

	it("falls back to document.execCommand and handles copy failure", async () => {
		Object.defineProperty(navigator, "clipboard", {
			configurable: true,
			value: undefined,
		});
		const execMock = vi.fn().mockReturnValue(true);
		Object.defineProperty(document, "execCommand", {
			configurable: true,
			value: execMock,
		});

		await expect(copyToClipboard("hello")).resolves.toBeUndefined();
		expect(execMock).toHaveBeenCalledWith("copy");

		execMock.mockReturnValue(false);
		const onError = vi.fn();
		render(
			<MorphButton copyText="fail-me" onError={onError}>
				Copy
			</MorphButton>,
		);
		await act(async () => {
			fireEvent.click(screen.getByRole("button"));
			await Promise.resolve();
		});
		expect(onError).toHaveBeenCalledTimes(1);
		expect(screen.getByRole("button").getAttribute("data-status")).toBe(
			"error",
		);
	});
});

describe("<MorphButton/> controlled mode, variants, sizes, slots & SSR", () => {
	it("renders all 6 variants, variantPreset, 3 sizes, and custom labels/icons", () => {
		const variants: MorphButtonVariant[] = [
			"solid",
			"outline",
			"ghost",
			"soft",
			"glow",
			"danger",
		];
		const sizes: MorphButtonSize[] = ["sm", "md", "lg"];

		for (const variant of variants) {
			const { unmount } = render(
				<MorphButton variant={variant}>{variant}</MorphButton>,
			);
			expect(screen.getByRole("button").getAttribute("data-variant")).toBe(
				variant,
			);
			expect(MORPH_BUTTON_VARIANTS[variant].name).toBe(variant);
			unmount();
		}

		for (const size of sizes) {
			const { unmount } = render(<MorphButton size={size}>{size}</MorphButton>);
			expect(screen.getByRole("button")).toBeTruthy();
			unmount();
		}

		render(
			<MorphButton
				classNames={{ icon: "custom-icon", label: "custom-label" }}
				icons={{ undo: <span data-testid="u-icon">U</span> }}
				labels={{
					undo: ({ remainingSeconds }) => `Cancel (${remainingSeconds}s)`,
				}}
				status="undo"
				undoDurationMs={4000}
				variantPreset={glowMorphVariant}
			>
				Go
			</MorphButton>,
		);

		const btn = screen.getByRole("button");
		expect(btn.getAttribute("data-variant")).toBe("glow");
		expect(screen.getByTestId("u-icon")).toBeTruthy();
		expect(btn.textContent).toContain("Cancel (4s)");
		expect(btn.textContent).toContain("Action pending — press again to undo");
	});

	it("renders cleanly on the server via renderToString (Next.js SSR safe)", () => {
		const html = renderToString(
			<MorphButton copyText="npx tailwolf" variant="outline">
				Copy CLI
			</MorphButton>,
		);
		expect(html).toContain('type="button"');
		expect(html).toContain('data-status="idle"');
		expect(html).toContain("Copy CLI");
	});
});
