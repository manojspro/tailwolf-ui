import { describe, expect, it } from "vitest";
import {
	parseInlineMarkdown,
	parseMarkdownBlock,
	repairStreamingMarkdown,
	sanitizeMarkdownUrl,
	splitMarkdownBlocks,
} from "../src/index.js";

describe("sanitizeMarkdownUrl", () => {
	it("allows safe protocols, anchors, and relative paths", () => {
		expect(sanitizeMarkdownUrl("https://tailwolf.pages.dev/docs")).toBe(
			"https://tailwolf.pages.dev/docs",
		);
		expect(sanitizeMarkdownUrl("http://example.com")).toBe(
			"http://example.com",
		);
		expect(sanitizeMarkdownUrl("mailto:hi@tailwolf.dev")).toBe(
			"mailto:hi@tailwolf.dev",
		);
		expect(sanitizeMarkdownUrl("#pricing")).toBe("#pricing");
		expect(sanitizeMarkdownUrl("/components/smooth-stream-md")).toBe(
			"/components/smooth-stream-md",
		);
		expect(sanitizeMarkdownUrl("./local.png")).toBe("./local.png");
		expect(sanitizeMarkdownUrl("../parent")).toBe("../parent");
		expect(sanitizeMarkdownUrl("?tab=vibe")).toBe("?tab=vibe");
		expect(sanitizeMarkdownUrl("docs/getting-started")).toBe(
			"docs/getting-started",
		);
	});

	it("blocks dangerous schemes, control-char obfuscation, and protocol-relative URLs", () => {
		expect(sanitizeMarkdownUrl("")).toBeNull();
		expect(sanitizeMarkdownUrl("   ")).toBeNull();
		expect(sanitizeMarkdownUrl("//evil.example/payload.js")).toBeNull();
		expect(sanitizeMarkdownUrl("javascript:alert(1)")).toBeNull();
		expect(sanitizeMarkdownUrl("  JaVa\tScRiPt:alert(1)")).toBeNull();
		expect(
			sanitizeMarkdownUrl("data:text/html,<script>alert(1)</script>"),
		).toBeNull();
		expect(sanitizeMarkdownUrl("vbscript:msgbox(1)")).toBeNull();
		expect(sanitizeMarkdownUrl("file:///etc/passwd")).toBeNull();
	});
});

describe("repairStreamingMarkdown", () => {
	it("returns empty string unchanged", () => {
		expect(repairStreamingMarkdown("")).toBe("");
	});

	it("closes unclosed backtick and tilde code fences cleanly without touching inner syntax", () => {
		expect(repairStreamingMarkdown("```ts\nconst x = a * b_c")).toBe(
			"```ts\nconst x = a * b_c\n```",
		);
		expect(repairStreamingMarkdown("~~~py\nprint('hi')\n")).toBe(
			"~~~py\nprint('hi')\n~~~",
		);
		// Already closed fence stays untouched
		expect(repairStreamingMarkdown("```js\nconst a = 1;\n```")).toBe(
			"```js\nconst a = 1;\n```",
		);
	});

	it("closes dangling inline code, bold, italic, strikethrough, and trims bare trailing markers", () => {
		expect(repairStreamingMarkdown("Use `useEffect")).toBe("Use `useEffect`");
		expect(repairStreamingMarkdown("Use `")).toBe("Use ");
		expect(repairStreamingMarkdown("This is **important")).toBe(
			"This is **important**",
		);
		expect(repairStreamingMarkdown("This is **")).toBe("This is ");
		expect(repairStreamingMarkdown("Mix **bold and *italic")).toBe(
			"Mix **bold and *italic***",
		);
		expect(repairStreamingMarkdown("Old ~~pricing")).toBe("Old ~~pricing~~");
		// Preserves snake_case identifiers and escaped stars
		expect(repairStreamingMarkdown("var snake_case_name and \\*star")).toBe(
			"var snake_case_name and \\*star",
		);
		// Ignores bullet markers at line start
		expect(repairStreamingMarkdown("* first item\n* **second")).toBe(
			"* first item\n* **second**",
		);
	});

	it("handles partial links, partial images, and in-progress GFM table separators", () => {
		expect(
			repairStreamingMarkdown("Read [TailWolf Docs](https://tailwolf.pa"),
		).toBe("Read TailWolf Docs");
		expect(repairStreamingMarkdown("Read [TailWolf Docs](")).toBe(
			"Read TailWolf Docs",
		);
		expect(
			repairStreamingMarkdown("Chart: ![Growth](https://cdn.example/a"),
		).toBe("Chart: ");
		expect(
			repairStreamingMarkdown("| Feature | Size | Status |\n| :--- | :--: | -"),
		).toBe("| Feature | Size | Status |\n| :--- | :---: | --- |");
		expect(repairStreamingMarkdown("| A | B |\n| ---: | --- |")).toBe(
			"| A | B |\n| ---: | --- |",
		);
	});
});

describe("splitMarkdownBlocks & GFM parser", () => {
	it("splits top-level blocks while keeping fenced code blocks intact", () => {
		expect(splitMarkdownBlocks("   \n\t ")).toEqual([]);

		const doc = [
			"# Heading",
			"",
			"Intro paragraph line 1",
			"line 2",
			"",
			"```ts",
			"const a = 1;",
			"",
			"const b = 2;",
			"```",
			"---",
			"Final paragraph",
		].join("\n");

		const blocks = splitMarkdownBlocks(doc);
		expect(blocks).toHaveLength(5);
		expect(blocks[0]).toBe("# Heading");
		expect(blocks[2]).toContain("const b = 2;");
		expect(blocks[3]).toBe("---");
		expect(blocks[4]).toBe("Final paragraph");
	});

	it("parses headings, quotes, lists, tasks, tables with alignment, and inline tokens", () => {
		const md = [
			"## Title ##",
			"> Quoted **note**",
			"> Second line",
			"",
			"- [x] Done task",
			"- [ ] Open task",
			"  - Nested child",
			"",
			"3. Third item",
			"4. Fourth item",
			"",
			"| Left | Center | Right |",
			"| :--- | :---: | ---: |",
			"| A \\| B | `code` |",
		].join("\n");

		const parsed = parseMarkdownBlock(md);
		expect(parsed.map((b) => b.type)).toEqual([
			"heading",
			"blockquote",
			"list",
			"list",
			"table",
		]);

		const table = parsed[4];
		expect(table?.type).toBe("table");
		if (table?.type === "table") {
			expect(table.alignments).toEqual(["left", "center", "right"]);
			expect(table.rows[0]).toEqual(["A | B", "`code`", ""]);
		}

		const inline = parseInlineMarkdown(
			"***All*** __Bold__ _Em_ ~~Del~~ ` code ` \\[esc\\] line1  \nline2\\\nline3 ![pic](https://x.test/a.png) [link](https://x.test)",
		);
		expect(inline.some((t) => t.type === "break")).toBe(true);
		expect(inline.some((t) => t.type === "code" && t.value === "code")).toBe(
			true,
		);
		expect(inline.some((t) => t.type === "image")).toBe(true);
		expect(inline.some((t) => t.type === "link")).toBe(true);
	});
});
