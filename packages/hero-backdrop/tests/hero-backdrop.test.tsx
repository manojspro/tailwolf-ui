import { act, cleanup, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
	AuroraBackdrop,
	createSeededRandom,
	FlowingBeams,
	HERO_BACKDROP_PALETTES,
	HeroBackdrop,
	type HeroBackdropIntensity,
	type HeroBackdropPalette,
	type HeroBackdropPreset,
	type HeroBackdropSpeed,
	LampGlow,
	MeshGradient,
	NoiseGrain,
	OrbitField,
	ShootingStars,
} from "../src/index.js";

afterEach(() => {
	cleanup();
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
});

describe("<HeroBackdrop /> stage, presets, refs & custom backdrop", () => {
	it("renders all 5 presets with foreground children and ref forwarding", () => {
		const presets: HeroBackdropPreset[] = [
			"lamp-stars",
			"aurora-grain",
			"beams-mesh",
			"orbit-glow",
			"cyber-grid",
		];

		for (const preset of presets) {
			const ref = createRef<HTMLDivElement>();
			const { container, unmount } = render(
				<HeroBackdrop preset={preset} ref={ref}>
					<h1>Hello {preset}</h1>
				</HeroBackdrop>,
			);
			const stage = container.querySelector('[data-tw-hb="stage"]');
			expect(stage).toBeTruthy();
			expect(ref.current).toBe(stage);
			expect(screen.getByText(`Hello ${preset}`)).toBeTruthy();
			unmount();
		}
	});

	it("supports callback refs, custom backdrop, and manual paused prop", () => {
		let captured: HTMLDivElement | null = null;
		const { container } = render(
			<HeroBackdrop
				backdrop={
					<>
						<AuroraBackdrop />
						<NoiseGrain opacity={0.08} />
					</>
				}
				palette="saffron"
				paused
				ref={(node) => {
					captured = node;
				}}
			>
				<span>Foreground</span>
			</HeroBackdrop>,
		);

		const stage = container.querySelector('[data-tw-hb="stage"]');
		expect(captured).toBe(stage);
		expect(stage?.getAttribute("data-tw-palette")).toBe("saffron");
		expect(stage?.getAttribute("data-tw-paused")).toBe("true");
		expect(container.querySelector('[data-tw-hb="aurora"]')).toBeTruthy();
		expect(container.querySelector('[data-tw-hb="grain"]')).toBeTruthy();
	});
});

describe("usePauseOffscreen (IntersectionObserver battery saver)", () => {
	it("pauses when scrolled offscreen and resumes when visible", () => {
		let ioCallback:
			| ((entries: ReadonlyArray<{ isIntersecting: boolean }>) => void)
			| undefined;
		const disconnect = vi.fn();
		const observe = vi.fn();

		class MockIntersectionObserver {
			constructor(
				cb: (entries: ReadonlyArray<{ isIntersecting: boolean }>) => void,
			) {
				ioCallback = cb;
			}
			observe = observe;
			disconnect = disconnect;
		}

		vi.stubGlobal("IntersectionObserver", MockIntersectionObserver);

		const { container, unmount } = render(
			<HeroBackdrop pauseOffscreen>Hero</HeroBackdrop>,
		);
		const stage = container.querySelector('[data-tw-hb="stage"]');

		expect(observe).toHaveBeenCalledTimes(1);
		expect(stage?.getAttribute("data-tw-paused")).toBe("false");

		act(() => {
			ioCallback?.([{ isIntersecting: false }]);
		});
		expect(stage?.getAttribute("data-tw-paused")).toBe("true");

		act(() => {
			ioCallback?.([{ isIntersecting: true }]);
		});
		expect(stage?.getAttribute("data-tw-paused")).toBe("false");

		unmount();
		expect(disconnect).toHaveBeenCalledTimes(1);
	});

	it("handles missing IntersectionObserver and pauseOffscreen={false} safely", () => {
		vi.stubGlobal("IntersectionObserver", undefined);
		const { container, rerender } = render(
			<HeroBackdrop pauseOffscreen>Hero</HeroBackdrop>,
		);
		expect(
			container
				.querySelector('[data-tw-hb="stage"]')
				?.getAttribute("data-tw-paused"),
		).toBe("false");

		rerender(<HeroBackdrop pauseOffscreen={false}>Hero</HeroBackdrop>);
		expect(
			container
				.querySelector('[data-tw-hb="stage"]')
				?.getAttribute("data-tw-paused"),
		).toBe("false");
	});
});

describe("All 7 standalone layers, 12 palettes, speeds, intensities & A11y", () => {
	it("renders every standalone layer with aria-hidden='true' and pointer-events-none", () => {
		const layers = [
			{ node: <FlowingBeams beamCount={6} />, attr: "beams" },
			{ node: <LampGlow position="bottom" />, attr: "lamp" },
			{ node: <AuroraBackdrop />, attr: "aurora" },
			{ node: <ShootingStars meteorCount={4} starCount={20} />, attr: "stars" },
			{ node: <MeshGradient />, attr: "mesh" },
			{
				node: (
					<OrbitField
						items={[<span key="a">A</span>, <span key="b">B</span>]}
						ringCount={4}
					/>
				),
				attr: "orbit",
			},
			{ node: <NoiseGrain />, attr: "grain" },
		];

		for (const item of layers) {
			const { container, unmount } = render(item.node);
			const el = container.querySelector(`[data-tw-hb="${item.attr}"]`);
			expect(el).toBeTruthy();
			expect(el?.getAttribute("aria-hidden")).toBe("true");
			expect(el?.className).toContain("pointer-events-none");
			unmount();
		}
	});

	it("supports all 12 palettes, 3 intensities, and 3 speeds", () => {
		const palettes = Object.keys(
			HERO_BACKDROP_PALETTES,
		) as HeroBackdropPalette[];
		expect(palettes).toHaveLength(12);

		const intensities: HeroBackdropIntensity[] = ["subtle", "medium", "vivid"];
		const speeds: HeroBackdropSpeed[] = ["slow", "normal", "fast"];

		for (const palette of palettes) {
			const { container, unmount } = render(
				<LampGlow intensity="vivid" palette={palette} speed="fast" />,
			);
			expect(container.querySelector('[data-tw-hb="lamp"]')).toBeTruthy();
			unmount();
		}

		for (const intensity of intensities) {
			for (const speed of speeds) {
				const { container, unmount } = render(
					<AuroraBackdrop intensity={intensity} speed={speed} />,
				);
				expect(container.querySelector('[data-tw-hb="aurora"]')).toBeTruthy();
				unmount();
			}
		}
	});
});

describe("Deterministic PRNG & Next.js SSR hydration safety", () => {
	it("produces identical SSR HTML across repeated renderToString calls", () => {
		const html1 = renderToString(
			<HeroBackdrop palette="turquoise" preset="lamp-stars">
				<h1>TailWolf UI</h1>
			</HeroBackdrop>,
		);
		const html2 = renderToString(
			<HeroBackdrop palette="turquoise" preset="lamp-stars">
				<h1>TailWolf UI</h1>
			</HeroBackdrop>,
		);
		expect(html1).toBe(html2);
		expect(html1).toContain("TailWolf UI");
		expect(html1).toContain("tailwolf-hero-backdrop-styles");

		const rngA = createSeededRandom(42);
		const rngB = createSeededRandom(42);
		const rngC = createSeededRandom(99);
		expect(rngA()).toBe(rngB());
		expect(rngA()).not.toBe(rngC());
	});
});
