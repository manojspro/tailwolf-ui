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
	AURA_TEXT_PALETTES,
	type AuraTextPalette,
	type AuraTextSpeed,
	BlurReveal,
	CountdownReel,
	NumberReel,
	ShimmerText,
	TextScramble,
	TypeCycle,
	WordFlip,
} from "../src/index.js";

afterEach(() => {
	cleanup();
	vi.useRealTimers();
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
});

describe("<BlurReveal /> & <WordFlip />", () => {
	it("renders word, char, and line splits with intact sr-only SEO text", () => {
		const { container, rerender } = render(
			<BlurReveal as="h1" inView={false} splitBy="word" text="Ship faster" />,
		);
		expect(container.querySelector("h1")?.getAttribute("data-tw-visible")).toBe(
			"true",
		);
		expect(container.querySelector(".sr-only")?.textContent).toBe(
			"Ship faster",
		);

		rerender(<BlurReveal inView={false} splitBy="char" text="Hi" />);
		expect(container.querySelector(".sr-only")?.textContent).toBe("Hi");

		rerender(
			<BlurReveal inView={false} splitBy="line" text={"Line 1\nLine 2"} />,
		);
		expect(container.querySelector(".sr-only")?.textContent).toBe(
			"Line 1\nLine 2",
		);
	});

	it("triggers BlurReveal on IntersectionObserver and cycles WordFlip", () => {
		vi.useFakeTimers();
		let ioCb:
			| ((entries: ReadonlyArray<{ isIntersecting: boolean }>) => void)
			| undefined;
		const disconnect = vi.fn();

		class MockIO {
			constructor(
				cb: (entries: ReadonlyArray<{ isIntersecting: boolean }>) => void,
			) {
				ioCb = cb;
			}
			observe = vi.fn();
			disconnect = disconnect;
		}
		vi.stubGlobal("IntersectionObserver", MockIO);

		const { container } = render(
			<>
				<BlurReveal inView once text="Hello World" />
				<WordFlip
					intervalMs={1000}
					palette="cyan"
					pauseOffscreen={false}
					words={["faster", "leaner"]}
				/>
			</>,
		);

		const blur = container.querySelector('[data-tw-at="blur"]');
		expect(blur?.getAttribute("data-tw-visible")).toBe("false");

		act(() => {
			ioCb?.([{ isIntersecting: true }]);
		});
		expect(blur?.getAttribute("data-tw-visible")).toBe("true");
		expect(disconnect).toHaveBeenCalled();

		const flip = container.querySelector('[data-tw-at="flip"]');
		expect(flip?.textContent).toContain("faster");
		act(() => {
			vi.advanceTimersByTime(1000);
		});
		expect(flip?.textContent).toContain("leaner");
	});

	it("pauses WordFlip when offscreen or manually paused", () => {
		vi.useFakeTimers();
		let ioCb:
			| ((entries: ReadonlyArray<{ isIntersecting: boolean }>) => void)
			| undefined;

		class MockIO {
			constructor(
				cb: (entries: ReadonlyArray<{ isIntersecting: boolean }>) => void,
			) {
				ioCb = cb;
			}
			observe = vi.fn();
			disconnect = vi.fn();
		}
		vi.stubGlobal("IntersectionObserver", MockIO);

		const { container } = render(
			<WordFlip intervalMs={500} pauseOffscreen words={["one", "two"]} />,
		);
		const flip = container.querySelector('[data-tw-at="flip"]');
		expect(flip?.getAttribute("data-tw-paused")).toBe("true");

		act(() => {
			ioCb?.([{ isIntersecting: true }]);
		});
		expect(flip?.getAttribute("data-tw-paused")).toBe("false");

		act(() => {
			ioCb?.([{ isIntersecting: false }]);
		});
		expect(flip?.getAttribute("data-tw-paused")).toBe("true");
	});
});

describe("<TextScramble />, <TypeCycle /> & <ShimmerText />", () => {
	it("decodes deterministically on mount and hover with intact sr-only text", () => {
		vi.useFakeTimers();
		const { container, rerender } = render(
			<TextScramble
				durationMs={210}
				seed={42}
				text="TAILWOLF"
				trigger="mount"
			/>,
		);
		expect(container.querySelector(".sr-only")?.textContent).toBe("TAILWOLF");

		act(() => {
			vi.advanceTimersByTime(300);
		});
		expect(container.textContent).toContain("TAILWOLF");

		const onEnter = vi.fn();
		rerender(
			<TextScramble
				durationMs={140}
				onPointerEnter={onEnter}
				text="DECODE"
				trigger="hover"
			/>,
		);
		const el = container.querySelector(
			'[data-tw-at="scramble"]',
		) as HTMLElement;
		fireEvent.pointerEnter(el);
		expect(onEnter).toHaveBeenCalledTimes(1);
		act(() => {
			vi.advanceTimersByTime(250);
		});
		expect(el.textContent).toContain("DECODE");
	});

	it("types and deletes phrases in TypeCycle and respects loop={false}", () => {
		vi.useFakeTimers();
		const { container } = render(
			<TypeCycle
				deleteSpeedMs={20}
				loop={false}
				pauseMs={100}
				pauseOffscreen={false}
				phrases={["AI", "UI"]}
				typeSpeedMs={20}
			/>,
		);
		expect(container.querySelector('[data-tw-at="type"]')).toBeTruthy();

		for (let step = 0; step < 6; step += 1) {
			act(() => {
				vi.advanceTimersByTime(110);
			});
		}
		expect(container.querySelector(".sr-only")?.textContent).toBe("UI");
	});

	it("renders ShimmerText across all 12 palettes and 3 speeds", () => {
		const palettes = Object.keys(AURA_TEXT_PALETTES) as AuraTextPalette[];
		expect(palettes).toHaveLength(12);
		const speeds: AuraTextSpeed[] = ["slow", "normal", "fast"];

		for (const palette of palettes) {
			const { container, unmount } = render(
				<ShimmerText palette={palette} pauseOffscreen={false}>
					Analyzing...
				</ShimmerText>,
			);
			expect(
				container
					.querySelector('[data-tw-at="shimmer"]')
					?.getAttribute("data-tw-palette"),
			).toBe(palette);
			unmount();
		}

		for (const speed of speeds) {
			const { container, unmount } = render(
				<ShimmerText pauseOffscreen={false} speed={speed}>
					Wave
				</ShimmerText>,
			);
			expect(container.querySelector('[data-tw-at="shimmer"]')).toBeTruthy();
			unmount();
		}
	});
});

describe("<NumberReel /> (USD, INR Lakhs/Crores & animateOnView)", () => {
	it("formats USD, en-IN Rupees Lakhs, and prefixes/suffixes with single sr-only reading", () => {
		const { container, rerender } = render(
			<NumberReel
				formatOptions={{
					style: "currency",
					currency: "USD",
					maximumFractionDigits: 0,
				}}
				locale="en-US"
				value={9999}
			/>,
		);
		expect(container.querySelector(".sr-only")?.textContent).toBe("$9,999");

		rerender(
			<NumberReel
				formatOptions={{ maximumFractionDigits: 0 }}
				locale="en-IN"
				prefix="₹"
				value={1245000}
			/>,
		);
		expect(container.querySelector(".sr-only")?.textContent).toBe("₹12,45,000");

		rerender(<NumberReel animateOnView from={0} suffix="%" value={99} />);
		expect(container.querySelector(".sr-only")?.textContent).toBe("99%");
	});
});

describe("<CountdownReel /> (Alarm Red Shift, Callbacks, TargetDate & Labels)", () => {
	it("transitions normal -> urgent (fires onUrgent once) -> complete (fires onComplete once)", () => {
		vi.useFakeTimers();
		let now = 1_000_000;
		const clock = { now: () => now };
		const onUrgent = vi.fn();
		const onComplete = vi.fn();

		const { container } = render(
			<CountdownReel
				clock={clock}
				completedContent={<span>Time is up!</span>}
				durationSeconds={35}
				onComplete={onComplete}
				onUrgent={onUrgent}
				urgentThresholdSeconds={30}
			/>,
		);

		const root = container.querySelector('[data-tw-at="countdown"]');
		expect(root?.getAttribute("data-tw-urgent")).toBe("false");
		expect(root?.getAttribute("data-tw-complete")).toBe("false");

		act(() => {
			now += 6_000;
			vi.advanceTimersByTime(1000);
		});
		expect(root?.getAttribute("data-tw-urgent")).toBe("true");
		expect(root?.className).toContain("text-rose-500");
		expect(onUrgent).toHaveBeenCalledTimes(1);

		act(() => {
			now += 5_000;
			vi.advanceTimersByTime(1000);
		});
		expect(onUrgent).toHaveBeenCalledTimes(1);

		act(() => {
			now += 30_000;
			vi.advanceTimersByTime(1000);
		});
		expect(root?.getAttribute("data-tw-complete")).toBe("true");
		expect(onComplete).toHaveBeenCalledTimes(1);
		expect(screen.getByText("Time is up!")).toBeTruthy();
	});

	it("supports targetDate (Date, number, ISO string) and labels format with days/hours", () => {
		const now = 1_700_000_000_000;
		const clock = { now: () => now };

		const { container, rerender } = render(
			<CountdownReel
				clock={clock}
				format="labels"
				paused
				targetDate={new Date(now + 90_061_000)}
			/>,
		);
		expect(container.textContent).toContain("d");
		expect(container.textContent).toContain("h");

		rerender(
			<CountdownReel
				clock={clock}
				paused
				showDays
				showHours
				targetDate={now + 5000}
			/>,
		);
		expect(container.querySelector('[data-tw-at="countdown"]')).toBeTruthy();

		rerender(
			<CountdownReel
				clock={clock}
				paused
				targetDate={new Date(now + 5000).toISOString()}
			/>,
		);
		expect(container.querySelector('[data-tw-at="countdown"]')).toBeTruthy();
	});
});

describe("Next.js SSR hydration safety (all 7 components)", () => {
	it("renders all 7 components cleanly via renderToString with real readable text", () => {
		const html = renderToString(
			<>
				<BlurReveal text="Hero Headline" />
				<WordFlip words={["fast", "lean"]} />
				<TextScramble text="DECODED" />
				<TypeCycle phrases={["Typewriter"]} />
				<ShimmerText>Analyzing...</ShimmerText>
				<NumberReel value={4200} />
				<CountdownReel durationSeconds={45} />
			</>,
		);
		expect(html).toContain("Hero Headline");
		expect(html).toContain("fast");
		expect(html).toContain("DECODED");
		expect(html).toContain("Typewriter");
		expect(html).toContain("Analyzing...");
		expect(html).toContain("4,200");
		expect(html).toContain("tailwolf-aura-text-styles");
	});
});
