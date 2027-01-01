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
	AURA_MASCOT_CHARACTERS,
	AURA_MASCOT_MOODS,
	AURA_MASCOT_PALETTES,
	AURA_MASCOT_SIZES,
	AuraMascot,
	type AuraMascotPalette,
	type AuraMascotSize,
} from "../src/index.js";

afterEach(() => {
	cleanup();
	vi.restoreAllMocks();
	vi.useRealTimers();
	Object.defineProperty(window, "matchMedia", {
		configurable: true,
		value: undefined,
	});
});

describe("AuraMascot — characters, moods, palettes & sizes", () => {
	it("renders all 7 original characters with aria-hidden decorative SVG", () => {
		for (const character of AURA_MASCOT_CHARACTERS) {
			const { container, unmount } = render(
				<AuraMascot character={character} />,
			);
			const root = container.querySelector("[data-tw-am]");
			expect(root?.getAttribute("data-tw-character")).toBe(character);
			const svg = container.querySelector("svg");
			expect(svg?.getAttribute("aria-hidden")).toBe("true");
			unmount();
		}
	});

	it("renders all 9 reactive moods including shy and peek paw states", () => {
		for (const mood of AURA_MASCOT_MOODS) {
			const { container, unmount } = render(<AuraMascot mood={mood} />);
			const root = container.querySelector("[data-tw-am]");
			expect(root?.getAttribute("data-tw-mood")).toBe(mood);
			unmount();
		}
	});

	it("supports all 12 TailWolf palettes and all 5 size presets", () => {
		const palettes = Object.keys(AURA_MASCOT_PALETTES) as AuraMascotPalette[];
		expect(palettes).toHaveLength(12);
		for (const palette of palettes) {
			const { container, unmount } = render(<AuraMascot palette={palette} />);
			expect(
				container
					.querySelector("[data-tw-am]")
					?.getAttribute("data-tw-palette"),
			).toBe(palette);
			unmount();
		}

		const sizes = Object.keys(AURA_MASCOT_SIZES) as AuraMascotSize[];
		expect(sizes).toHaveLength(5);
		for (const size of sizes) {
			const { container, unmount } = render(<AuraMascot size={size} />);
			const root = container.querySelector("[data-tw-am]") as HTMLElement;
			expect(root.style.width).toBe(`${AURA_MASCOT_SIZES[size]}px`);
			expect(root.style.height).toBe(`${AURA_MASCOT_SIZES[size]}px`);
			unmount();
		}
	});

	it("forwards both object refs and callback refs", () => {
		const objRef = createRef<HTMLDivElement>();
		const { unmount } = render(<AuraMascot ref={objRef} />);
		expect(objRef.current?.getAttribute("data-tw-am")).toBe("");
		unmount();

		let captured: HTMLDivElement | null = null;
		render(
			<AuraMascot
				ref={(node) => {
					captured = node;
				}}
			/>,
		);
		expect(captured).not.toBeNull();
	});
});

describe("AuraMascot — zero-re-render eye tracking & lookAt", () => {
	it("updates --tw-eye-x and --tw-eye-y on pointermove via rAF, ignores touch, and cleans up", () => {
		const pendingCb: { current?: FrameRequestCallback } = {};
		const rafSpy = vi
			.spyOn(window, "requestAnimationFrame")
			.mockImplementation((cb) => {
				pendingCb.current = cb;
				return 42;
			});
		const cancelSpy = vi
			.spyOn(window, "cancelAnimationFrame")
			.mockImplementation(() => {});

		const { container, unmount } = render(<AuraMascot followCursor />);
		const root = container.querySelector("[data-tw-am]") as HTMLElement;
		vi.spyOn(root, "getBoundingClientRect").mockReturnValue({
			left: 100,
			top: 100,
			width: 100,
			height: 100,
			right: 200,
			bottom: 200,
			x: 100,
			y: 100,
			toJSON: () => ({}),
		});

		const touchEvent = new Event("pointermove") as PointerEvent;
		Object.defineProperty(touchEvent, "pointerType", { value: "touch" });
		Object.defineProperty(touchEvent, "clientX", { value: 300 });
		Object.defineProperty(touchEvent, "clientY", { value: 150 });
		window.dispatchEvent(touchEvent);
		expect(rafSpy).not.toHaveBeenCalled();

		const mouseEvent = new Event("pointermove") as PointerEvent;
		Object.defineProperty(mouseEvent, "pointerType", { value: "mouse" });
		Object.defineProperty(mouseEvent, "clientX", { value: 350 });
		Object.defineProperty(mouseEvent, "clientY", { value: 150 });
		window.dispatchEvent(mouseEvent);
		expect(rafSpy).toHaveBeenCalledTimes(1);

		pendingCb.current?.(16);
		expect(root.style.getPropertyValue("--tw-eye-x")).toBe("4.00px");
		expect(root.style.getPropertyValue("--tw-eye-y")).toBe("0.00px");

		const centerEvent = new Event("pointermove") as PointerEvent;
		Object.defineProperty(centerEvent, "pointerType", { value: "mouse" });
		Object.defineProperty(centerEvent, "clientX", { value: 150 });
		Object.defineProperty(centerEvent, "clientY", { value: 150 });
		window.dispatchEvent(centerEvent);
		pendingCb.current?.(32);
		expect(root.style.getPropertyValue("--tw-eye-x")).toBe("0.00px");

		window.dispatchEvent(mouseEvent);
		unmount();
		expect(cancelSpy).toHaveBeenCalledWith(42);
	});

	it("supports manual lookAt override, thinking gaze, locked moods, and reduced-motion", () => {
		const { container, rerender } = render(
			<AuraMascot lookAt={{ x: 2, y: -0.5 }} />,
		);
		const root = container.querySelector("[data-tw-am]") as HTMLElement;
		expect(root.style.getPropertyValue("--tw-eye-x")).toBe("4.00px");
		expect(root.style.getPropertyValue("--tw-eye-y")).toBe("-2.00px");

		rerender(<AuraMascot mood="thinking" />);
		expect(root.style.getPropertyValue("--tw-eye-x")).toBe("1.50px");
		expect(root.style.getPropertyValue("--tw-eye-y")).toBe("-2.50px");

		rerender(<AuraMascot mood="shy" />);
		expect(root.style.getPropertyValue("--tw-eye-x")).toBe("0.00px");
		expect(root.style.getPropertyValue("--tw-eye-y")).toBe("0.00px");

		rerender(<AuraMascot followCursor={false} mood="idle" />);
		expect(root.style.getPropertyValue("--tw-eye-x")).toBe("0.00px");

		Object.defineProperty(window, "matchMedia", {
			configurable: true,
			value: vi.fn().mockReturnValue({ matches: true }),
		});
		rerender(<AuraMascot followCursor mood="happy" />);
		expect(root.style.getPropertyValue("--tw-eye-x")).toBe("0.00px");
	});
});

describe("AuraMascot — poke, speech bubble, floating & offscreen pause", () => {
	it("triggers poke hop and onPoke callback when interactive", () => {
		vi.useFakeTimers();
		const onPoke = vi.fn();
		const { container } = render(
			<AuraMascot ariaLabel="Pet the wolf" interactive onPoke={onPoke} />,
		);
		const btn = screen.getByRole("button", { name: "Pet the wolf" });
		const root = container.querySelector("[data-tw-am]");

		fireEvent.click(btn);
		expect(onPoke).toHaveBeenCalledTimes(1);
		expect(root?.getAttribute("data-tw-poked")).toBe("true");

		act(() => {
			vi.advanceTimersByTime(800);
		});
		expect(root?.getAttribute("data-tw-poked")).toBe("false");
	});

	it("renders speech bubble in top/left/right placements and hides when showSpeech=false", () => {
		const { rerender } = render(
			<AuraMascot speech="7-day streak!" speechPlacement="top" />,
		);
		const bubble = screen.getByText("7-day streak!");
		expect(bubble.getAttribute("aria-live")).toBe("polite");

		rerender(<AuraMascot speech="Hi left" speechPlacement="left" />);
		expect(screen.getByText("Hi left")).toBeTruthy();

		rerender(<AuraMascot speech="Hi right" speechPlacement="right" />);
		expect(screen.getByText("Hi right")).toBeTruthy();

		rerender(<AuraMascot showSpeech={false} speech="Hidden tip" />);
		expect(screen.queryByText("Hidden tip")).toBeNull();
	});

	it("renders floating corner companion with dismiss button", () => {
		const onDismiss = vi.fn();
		render(
			<AuraMascot dismissible floating="bottom-right" onDismiss={onDismiss} />,
		);
		const dismissBtn = screen.getByRole("button", { name: "Dismiss mascot" });
		fireEvent.click(dismissBtn);
		expect(onDismiss).toHaveBeenCalledTimes(1);
	});

	it("pauses animations off-screen via IntersectionObserver and falls back safely", () => {
		let ioCallback: IntersectionObserverCallback | null = null;
		const disconnect = vi.fn();

		class MockIO {
			constructor(cb: IntersectionObserverCallback) {
				ioCallback = cb;
			}
			observe() {}
			disconnect = disconnect;
		}
		vi.stubGlobal("IntersectionObserver", MockIO);

		const { container, rerender, unmount } = render(
			<AuraMascot pauseOffscreen />,
		);
		const root = container.querySelector("[data-tw-am]");
		expect(root?.getAttribute("data-tw-paused")).toBe("false");

		act(() => {
			ioCallback?.(
				[{ isIntersecting: false } as IntersectionObserverEntry],
				{} as IntersectionObserver,
			);
		});
		expect(root?.getAttribute("data-tw-paused")).toBe("true");

		rerender(<AuraMascot paused />);
		expect(root?.getAttribute("data-tw-paused")).toBe("true");

		unmount();
		expect(disconnect).toHaveBeenCalled();

		vi.stubGlobal("IntersectionObserver", undefined);
		const { container: c2 } = render(<AuraMascot pauseOffscreen />);
		expect(
			c2.querySelector("[data-tw-am]")?.getAttribute("data-tw-paused"),
		).toBe("false");
	});
});

describe("AuraMascot — Next.js SSR safety", () => {
	it("renders deterministic HTML via renderToString with zero window errors", () => {
		const html1 = renderToString(
			<AuraMascot
				character="tiger"
				mood="happy"
				palette="saffron"
				speech="Roar!"
			/>,
		);
		const html2 = renderToString(
			<AuraMascot
				character="tiger"
				mood="happy"
				palette="saffron"
				speech="Roar!"
			/>,
		);
		expect(html1).toBe(html2);
		expect(html1).toContain('data-tw-character="tiger"');
		expect(html1).toContain("Roar!");
	});
});
