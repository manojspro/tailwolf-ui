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
	AURA_CARD_PALETTES,
	AuraCard,
	type AuraCardIntensity,
	type AuraCardPalette,
	type AuraCardPreset,
	type AuraCardSpeed,
	BorderBeam,
	FlipCard,
} from "../src/index.js";

afterEach(() => {
	cleanup();
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
});

function TrackedCard({
	onRender,
	onPointerMove,
	onPointerLeave,
}: {
	readonly onRender: () => void;
	readonly onPointerMove: () => void;
	readonly onPointerLeave: () => void;
}) {
	onRender();
	return (
		<AuraCard
			foil
			maxTilt={10}
			onPointerLeave={onPointerLeave}
			onPointerMove={onPointerMove}
			spotlight
			tilt
		>
			Interactive
		</AuraCard>
	);
}

describe("<AuraCard /> presets, semantic tags, refs & 12 palettes", () => {
	it("renders all 6 presets, semantic tags, and forwards object + callback refs", () => {
		const presets: AuraCardPreset[] = [
			"spotlight",
			"beam",
			"tilt-foil",
			"glass-beam",
			"neon-aura",
			"bento",
		];

		for (const preset of presets) {
			const ref = createRef<HTMLDivElement>();
			const { container, unmount } = render(
				<AuraCard as="article" preset={preset} ref={ref}>
					<span>Card {preset}</span>
				</AuraCard>,
			);
			const card = container.querySelector('[data-tw-aura="card"]');
			expect(card?.tagName).toBe("ARTICLE");
			expect(ref.current).toBe(card);
			expect(screen.getByText(`Card ${preset}`)).toBeTruthy();
			unmount();
		}

		let captured: HTMLDivElement | null = null;
		const { container } = render(
			<AuraCard
				as="section"
				paused
				ref={(node) => {
					captured = node;
				}}
			>
				Section Card
			</AuraCard>,
		);
		const card = container.querySelector('[data-tw-aura="card"]');
		expect(card?.tagName).toBe("SECTION");
		expect(captured).toBe(card);
		expect(card?.getAttribute("data-tw-paused")).toBe("true");
	});

	it("supports all 12 palettes, 3 intensities, and 3 speeds", () => {
		const palettes = Object.keys(AURA_CARD_PALETTES) as AuraCardPalette[];
		expect(palettes).toHaveLength(12);

		const intensities: AuraCardIntensity[] = ["subtle", "medium", "vivid"];
		const speeds: AuraCardSpeed[] = ["slow", "normal", "fast"];

		for (const palette of palettes) {
			const { container, unmount } = render(
				<AuraCard palette={palette} preset="glass-beam">
					{palette}
				</AuraCard>,
			);
			expect(
				container
					.querySelector('[data-tw-aura="card"]')
					?.getAttribute("data-tw-palette"),
			).toBe(palette);
			unmount();
		}

		for (const intensity of intensities) {
			for (const speed of speeds) {
				const { container, unmount } = render(
					<AuraCard intensity={intensity} preset="neon-aura" speed={speed}>
						Aura
					</AuraCard>,
				);
				expect(container.querySelector('[data-tw-aura="pulse"]')).toBeTruthy();
				unmount();
			}
		}
	});
});

describe("usePointerAura (zero-re-render rAF tracking, touch guard & cleanup)", () => {
	it("updates CSS variables without React re-renders, ignores touch, and resets on leave", () => {
		let renderCount = 0;
		const userMove = vi.fn();
		const userLeave = vi.fn();

		let queuedFrame: FrameRequestCallback | null = null;
		const raf = vi.fn((cb: FrameRequestCallback) => {
			queuedFrame = cb;
			return 7;
		});
		const caf = vi.fn();
		vi.stubGlobal("requestAnimationFrame", raf);
		vi.stubGlobal("cancelAnimationFrame", caf);

		const { container, unmount } = render(
			<TrackedCard
				onPointerLeave={userLeave}
				onPointerMove={userMove}
				onRender={() => {
					renderCount += 1;
				}}
			/>,
		);
		const card = container.querySelector(
			'[data-tw-aura="card"]',
		) as HTMLElement;
		vi.spyOn(card, "getBoundingClientRect").mockReturnValue({
			left: 0,
			top: 0,
			width: 200,
			height: 100,
			right: 200,
			bottom: 100,
			x: 0,
			y: 0,
			toJSON: () => ({}),
		});

		expect(renderCount).toBe(1);

		fireEvent.pointerMove(card, {
			clientX: 150,
			clientY: 25,
			pointerType: "touch",
		});
		expect(raf).not.toHaveBeenCalled();

		fireEvent.pointerMove(card, {
			clientX: 150,
			clientY: 25,
			pointerType: "mouse",
		});
		fireEvent.pointerMove(card, {
			clientX: 180,
			clientY: 50,
			pointerType: "mouse",
		});
		expect(raf).toHaveBeenCalledTimes(1);
		expect(userMove).toHaveBeenCalledTimes(3);

		act(() => {
			queuedFrame?.(16);
		});
		expect(card.style.getPropertyValue("--tw-x")).toBe("180.0px");
		expect(card.style.getPropertyValue("--tw-y")).toBe("50.0px");
		expect(card.style.getPropertyValue("--tw-active")).toBe("1");
		expect(card.style.getPropertyValue("--tw-ry")).toBe("8.00deg");
		expect(renderCount).toBe(1);

		fireEvent.pointerLeave(card);
		expect(userLeave).toHaveBeenCalledTimes(1);
		expect(card.style.getPropertyValue("--tw-active")).toBe("0");
		expect(card.style.getPropertyValue("--tw-rx")).toBe("0deg");
		expect(card.style.getPropertyValue("--tw-ry")).toBe("0deg");

		fireEvent.pointerMove(card, {
			clientX: 100,
			clientY: 50,
			pointerType: "mouse",
		});
		unmount();
		expect(caf).toHaveBeenCalledWith(7);
	});
});

describe("usePauseOffscreen (IntersectionObserver battery saver)", () => {
	it("pauses animated cards when scrolled offscreen and resumes when visible", () => {
		let ioCallback:
			| ((entries: ReadonlyArray<{ isIntersecting: boolean }>) => void)
			| undefined;
		const observe = vi.fn();
		const disconnect = vi.fn();

		class MockIO {
			constructor(
				cb: (entries: ReadonlyArray<{ isIntersecting: boolean }>) => void,
			) {
				ioCallback = cb;
			}
			observe = observe;
			disconnect = disconnect;
		}
		vi.stubGlobal("IntersectionObserver", MockIO);

		const { container, unmount } = render(
			<AuraCard preset="beam">Beam Card</AuraCard>,
		);
		const card = container.querySelector('[data-tw-aura="card"]');
		expect(observe).toHaveBeenCalledTimes(1);
		expect(card?.getAttribute("data-tw-paused")).toBe("false");

		act(() => {
			ioCallback?.([{ isIntersecting: false }]);
		});
		expect(card?.getAttribute("data-tw-paused")).toBe("true");

		act(() => {
			ioCallback?.([{ isIntersecting: true }]);
		});
		expect(card?.getAttribute("data-tw-paused")).toBe("false");

		unmount();
		expect(disconnect).toHaveBeenCalledTimes(1);
	});

	it("handles missing IntersectionObserver safely", () => {
		vi.stubGlobal("IntersectionObserver", undefined);
		const { container } = render(<AuraCard preset="beam">Safe</AuraCard>);
		expect(
			container
				.querySelector('[data-tw-aura="card"]')
				?.getAttribute("data-tw-paused"),
		).toBe("false");
	});
});

describe("Standalone <BorderBeam /> & Accessible <FlipCard />", () => {
	it("renders standalone <BorderBeam /> with aria-hidden and pointer-events-none", () => {
		const { container } = render(
			<div className="relative overflow-hidden rounded-2xl">
				<BorderBeam borderWidth={2} palette="saffron" speed="fast" />
			</div>,
		);
		const beam = container.querySelector('[data-tw-aura="beam"]');
		expect(beam).toBeTruthy();
		expect(beam?.getAttribute("aria-hidden")).toBe("true");
		expect(beam?.className).toContain("pointer-events-none");
		expect(container.querySelector("#tailwolf-aura-card-styles")).toBeTruthy();
	});

	it("supports uncontrolled click, hover, controlled, manual, and vertical <FlipCard />", () => {
		const onFlip = vi.fn();
		const { container, rerender } = render(
			<FlipCard
				back={<span>Back Face</span>}
				borderBeam
				front={<span>Front Face</span>}
				glass
				onFlipChange={onFlip}
			/>,
		);

		const flipRoot = container.querySelector('[data-tw-aura="flip"]');
		const btn = screen.getByRole("button");
		expect(flipRoot?.getAttribute("data-tw-flipped")).toBe("false");
		expect(btn.getAttribute("aria-pressed")).toBe("false");

		fireEvent.click(btn);
		expect(flipRoot?.getAttribute("data-tw-flipped")).toBe("true");
		expect(btn.getAttribute("aria-pressed")).toBe("true");
		expect(onFlip).toHaveBeenCalledWith(true);

		rerender(
			<FlipCard
				back={<span>Back Face</span>}
				direction="vertical"
				front={<span>Front Face</span>}
				trigger="hover"
			/>,
		);
		const hoverBtn = screen.getByRole("button");
		fireEvent.pointerEnter(hoverBtn, { pointerType: "mouse" });
		expect(flipRoot?.getAttribute("data-tw-flipped")).toBe("true");
		fireEvent.pointerLeave(hoverBtn, { pointerType: "mouse" });
		expect(flipRoot?.getAttribute("data-tw-flipped")).toBe("false");

		rerender(
			<FlipCard
				back={<span>Back Face</span>}
				flipped
				front={<span>Front Face</span>}
				trigger="manual"
			/>,
		);
		expect(screen.queryByRole("button")).toBeNull();
		expect(flipRoot?.getAttribute("data-tw-flipped")).toBe("true");
	});
});

describe("Next.js SSR hydration safety", () => {
	it("renders AuraCard, BorderBeam, and FlipCard cleanly via renderToString", () => {
		const html = renderToString(
			<>
				<AuraCard palette="cyan" preset="glass-beam">
					<h2>Pro Plan</h2>
				</AuraCard>
				<BorderBeam palette="emerald" />
				<FlipCard back={<span>Details</span>} front={<span>Pass</span>} />
			</>,
		);
		expect(html).toContain("Pro Plan");
		expect(html).toContain("tailwolf-aura-card-styles");
		expect(html).toContain("Pass");
	});
});
