import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
	claudeMarkdownTheme,
	SMOOTH_MARKDOWN_THEMES,
	type SmoothMarkdownThemeName,
	SmoothStreamMD,
} from "../src/index.js";

afterEach(() => {
	cleanup();
});

describe("<SmoothStreamMD /> rendering, themes, streaming & XSS protection", () => {
	it("renders all 6 AI-inspired themes and custom themePreset cleanly", () => {
		const themeNames = Object.keys(
			SMOOTH_MARKDOWN_THEMES,
		) as SmoothMarkdownThemeName[];
		expect(themeNames).toEqual([
			"minimal",
			"deepseek",
			"chatgpt",
			"claude",
			"gemini",
			"perplexity",
		]);

		for (const name of themeNames) {
			const { container, unmount } = render(
				<SmoothStreamMD content={`Hello **${name}**`} theme={name} />,
			);
			const root = container.firstElementChild;
			expect(root?.getAttribute("data-theme")).toBe(name);
			expect(screen.getByText(name).tagName).toBe("STRONG");
			unmount();
		}

		const { container } = render(
			<SmoothStreamMD
				ariaLabel="Claude reply"
				className="custom-root"
				classNames={{ paragraph: "custom-p", cursor: "custom-caret" }}
				content="Editorial reply"
				id="reply-1"
				isStreaming
				themePreset={claudeMarkdownTheme}
			/>,
		);
		expect(
			container.querySelector("#reply-1")?.getAttribute("data-theme"),
		).toBe("claude");
		expect(container.querySelector("[data-tailwolf-cursor]")).not.toBeNull();
	});

	it("renders full GFM elements (H1-H6, lists, tasks, blockquote, hr, table, links, images)", () => {
		const fullMd = [
			"# H1",
			"## H2",
			"### H3",
			"#### H4",
			"##### H5",
			"###### H6",
			"",
			"Paragraph with **bold**, *italic*, ~~strike~~, `inline()`, [External](https://tailwolf.pages.dev), [Local](/docs), and ![Wolf](https://tailwolf.pages.dev/logo.png).",
			"",
			"> Quoted insight",
			"",
			"---",
			"",
			"- [x] Shipped",
			"- [ ] Next",
			"",
			"2. Second",
			"3. Third",
			"",
			"| Col A | Col B | Col C |",
			"| :--- | :---: | ---: |",
			"| L | C | R |",
		].join("\n");

		const { container } = render(<SmoothStreamMD content={fullMd} />);

		expect(container.querySelector("h1")?.textContent).toBe("H1");
		expect(container.querySelector("h2")?.textContent).toBe("H2");
		expect(container.querySelector("h3")?.textContent).toBe("H3");
		expect(container.querySelector("h4")?.textContent).toBe("H4");
		expect(container.querySelector("h5")?.textContent).toBe("H5");
		expect(container.querySelector("h6")?.textContent).toBe("H6");
		expect(container.querySelector("blockquote")).not.toBeNull();
		expect(container.querySelector("hr")).not.toBeNull();
		expect(container.querySelector("ol")?.getAttribute("start")).toBe("2");

		const checkboxes = container.querySelectorAll('input[type="checkbox"]');
		expect(checkboxes).toHaveLength(2);
		expect((checkboxes[0] as HTMLInputElement).checked).toBe(true);
		expect((checkboxes[1] as HTMLInputElement).checked).toBe(false);

		const extLink = screen.getByRole("link", { name: "External" });
		expect(extLink.getAttribute("target")).toBe("_blank");
		expect(extLink.getAttribute("rel")).toBe("noopener noreferrer");

		const localLink = screen.getByRole("link", { name: "Local" });
		expect(localLink.getAttribute("target")).toBeNull();

		const img = container.querySelector("img");
		expect(img?.getAttribute("src")).toBe(
			"https://tailwolf.pages.dev/logo.png",
		);
		expect(img?.getAttribute("alt")).toBe("Wolf");

		const headers = container.querySelectorAll("th");
		expect(headers[0]?.className).toContain("text-left");
		expect(headers[1]?.className).toContain("text-center");
		expect(headers[2]?.className).toContain("text-right");
	});

	it("blocks XSS raw HTML, javascript: links, and data: images safely", () => {
		const malicious = [
			'<script>window.__xss = true;</script><img src=x onerror="alert(1)">',
			"",
			"[Click Evil](javascript:alert(1))",
			"[Data Link](data:text/html;base64,PHNjcmlwdD4=)",
			"![Bad Img](javascript:alert(2))",
		].join("\n");

		const { container } = render(<SmoothStreamMD content={malicious} />);
		expect(container.querySelector("script")).toBeNull();
		expect(container.querySelector("a")).toBeNull();
		expect(container.querySelector("img")).toBeNull();
		expect(container.textContent).toContain("Click Evil");
		expect(container.textContent).toContain("Bad Img");
	});

	it("streams token-by-token without leaking unclosed fences or raw bold markers", () => {
		const fullReply =
			"Streaming **fast** with [TailWolf](https://tailwolf.pages.dev).\n\n```ts\nconst ok = true;\n```";

		const { container, rerender } = render(
			<SmoothStreamMD content="" isStreaming showCursor />,
		);
		expect(container.querySelector("[data-tailwolf-cursor]")).not.toBeNull();

		// Step through partial chunks
		const checkpoints = [
			"Streaming **fa",
			"Streaming **fast** with [TailWolf](https://tail",
			"Streaming **fast** with [TailWolf](https://tailwolf.pages.dev).\n\n```ts\nconst ok =",
			fullReply,
		];

		for (const chunk of checkpoints) {
			rerender(<SmoothStreamMD content={chunk} isStreaming />);
			expect(container.textContent).not.toContain("```");
		}

		// Finish stream
		rerender(<SmoothStreamMD content={fullReply} isStreaming={false} />);
		expect(container.querySelector("[data-tailwolf-cursor]")).toBeNull();
		expect(container.querySelector("pre code")?.textContent).toBe(
			"const ok = true;",
		);
		expect(screen.getByRole("link", { name: "TailWolf" })).toBeDefined();
	});

	it("memoizes completed blocks so earlier blocks do not re-render as the tail streams", () => {
		const renderParagraph = vi.fn(({ children, className }) => (
			<p className={className}>{children}</p>
		));
		const components = { paragraph: renderParagraph };

		const { rerender } = render(
			<SmoothStreamMD
				components={components}
				content={"First finished paragraph.\n\nSecond paragraph sta"}
				isStreaming
			/>,
		);
		expect(renderParagraph).toHaveBeenCalledTimes(2);

		// Update only the second (tail) paragraph — first block stays memoized
		rerender(
			<SmoothStreamMD
				components={components}
				content={"First finished paragraph.\n\nSecond paragraph streaming more"}
				isStreaming
			/>,
		);
		expect(renderParagraph).toHaveBeenCalledTimes(3);
	});

	it("supports renderCodeBlock escape hatch and custom component overrides", () => {
		const { container } = render(
			<SmoothStreamMD
				components={{
					heading: ({ level, children }) => (
						<div data-custom-heading={level}>{children}</div>
					),
					link: ({ href, children }) => (
						<a data-custom-link={href} href={href}>
							{children}
						</a>
					),
					image: ({ src, alt }) => <figure data-custom-img={src}>{alt}</figure>,
					blockquote: ({ children }) => (
						<aside data-custom-quote="">{children}</aside>
					),
					table: ({ children }) => (
						<table data-custom-table="">{children}</table>
					),
				}}
				content={[
					"# Custom Heading",
					"",
					"[Custom Link](https://tailwolf.pages.dev) ![Pic](https://tailwolf.pages.dev/a.png)",
					"",
					"> Custom Quote",
					"",
					"| A |",
					"| --- |",
					"| 1 |",
					"",
					"```ts",
					"export const x = 1;",
					"```",
				].join("\n")}
				linkTarget="_self"
				renderCodeBlock={({ code, language }) => (
					<div data-shiki-lang={language}>{code}</div>
				)}
				showCursor={false}
			/>,
		);

		expect(container.querySelector('[data-custom-heading="1"]')).not.toBeNull();
		expect(container.querySelector("[data-custom-link]")).not.toBeNull();
		expect(container.querySelector("[data-custom-img]")).not.toBeNull();
		expect(container.querySelector("[data-custom-quote]")).not.toBeNull();
		expect(container.querySelector("[data-custom-table]")).not.toBeNull();
		expect(container.querySelector('[data-shiki-lang="ts"]')?.textContent).toBe(
			"export const x = 1;",
		);
	});
});
