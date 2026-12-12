export type TableAlignment = "left" | "center" | "right" | undefined;

export interface ListItemNode {
	readonly text: string;
	readonly checked?: boolean;
	readonly children?: readonly MarkdownBlock[];
}

export type MarkdownBlock =
	| {
			readonly type: "heading";
			readonly level: 1 | 2 | 3 | 4 | 5 | 6;
			readonly text: string;
	  }
	| { readonly type: "code"; readonly language: string; readonly code: string }
	| { readonly type: "hr" }
	| { readonly type: "blockquote"; readonly blocks: readonly MarkdownBlock[] }
	| {
			readonly type: "list";
			readonly ordered: boolean;
			readonly start: number;
			readonly items: readonly ListItemNode[];
	  }
	| {
			readonly type: "table";
			readonly headers: readonly string[];
			readonly alignments: readonly TableAlignment[];
			readonly rows: readonly (readonly string[])[];
	  }
	| { readonly type: "paragraph"; readonly text: string };

export type InlineToken =
	| { readonly type: "text"; readonly value: string }
	| { readonly type: "break" }
	| { readonly type: "code"; readonly value: string }
	| { readonly type: "strong"; readonly children: readonly InlineToken[] }
	| { readonly type: "em"; readonly children: readonly InlineToken[] }
	| { readonly type: "del"; readonly children: readonly InlineToken[] }
	| {
			readonly type: "link";
			readonly href: string;
			readonly children: readonly InlineToken[];
	  }
	| { readonly type: "image"; readonly src: string; readonly alt: string };

const FENCE_RE = /^(\s{0,3})(`{3,}|~{3,})(.*)$/;
const HEADING_RE = /^\s{0,3}(#{1,6})(?:\s+(.*?))?\s*#*\s*$/;
const HR_RE = /^\s{0,3}(?:(-|\*|_)\s*){3,}$/;
const UL_ITEM_RE = /^(\s*)([-*+])\s+(.*)$/;
const OL_ITEM_RE = /^(\s*)(\d+)\.\s+(.*)$/;
const TASK_RE = /^\[([ xX])\]\s+(.*)$/;
const TABLE_SEP_RE = /^\s*\|?\s*:?-{3,}:?\s*(?:\|\s*:?-{3,}:?\s*)*\|?\s*$/;
const WORD_RE = /[A-Za-z0-9]/;

const isWordChar = (ch: string | undefined): boolean =>
	ch !== undefined && WORD_RE.test(ch);

const isClosingFence = (
	match: RegExpExecArray | null,
	fChar: string,
	fLen: number,
): boolean =>
	match !== null &&
	match[2] !== undefined &&
	match[2][0] === fChar &&
	match[2].length >= fLen &&
	(match[3] ?? "").trim().length === 0;

/**
 * Splits a Markdown document into fence-aware top-level blocks so completed blocks
 * remain stable strings for `React.memo` while only the final streaming block updates.
 */
export function splitMarkdownBlocks(markdown: string): readonly string[] {
	if (markdown.trim().length === 0) {
		return [];
	}

	const lines = markdown.replace(/\r\n?/g, "\n").split("\n");
	const blocks: string[] = [];
	let current: string[] = [];
	let fenceChar: string | null = null;
	let fenceLen = 0;

	const flush = (): void => {
		if (current.length > 0) {
			blocks.push(current.join("\n"));
			current = [];
		}
	};

	for (const line of lines) {
		const fenceMatch = FENCE_RE.exec(line);
		if (fenceChar !== null) {
			current.push(line);
			if (isClosingFence(fenceMatch, fenceChar, fenceLen)) {
				fenceChar = null;
				fenceLen = 0;
				flush();
			}
			continue;
		}
		if (fenceMatch !== null && fenceMatch[2] !== undefined) {
			flush();
			fenceChar = fenceMatch[2][0] ?? "`";
			fenceLen = fenceMatch[2].length;
			current.push(line);
			continue;
		}
		if (line.trim().length === 0) {
			flush();
			continue;
		}
		if (HEADING_RE.test(line) || HR_RE.test(line)) {
			flush();
			blocks.push(line);
			continue;
		}
		current.push(line);
	}

	flush();
	return blocks;
}

function splitTableRow(line: string): string[] {
	let trimmed = line.trim();
	if (trimmed.startsWith("|")) {
		trimmed = trimmed.slice(1);
	}
	if (trimmed.endsWith("|") && !trimmed.endsWith("\\|")) {
		trimmed = trimmed.slice(0, -1);
	}

	const cells: string[] = [];
	let buf = "";
	for (let i = 0; i < trimmed.length; i++) {
		const ch = trimmed[i];
		if (ch === "\\" && trimmed[i + 1] === "|") {
			buf += "|";
			i++;
		} else if (ch === "|") {
			cells.push(buf.trim());
			buf = "";
		} else if (ch !== undefined) {
			buf += ch;
		}
	}
	cells.push(buf.trim());
	return cells;
}

function parseTableAlignments(sepLine: string): TableAlignment[] {
	return splitTableRow(sepLine).map((cell) => {
		const left = cell.startsWith(":");
		const right = cell.endsWith(":");
		if (left && right) {
			return "center";
		}
		return right ? "right" : left ? "left" : undefined;
	});
}

function isBlockStarter(line: string, nextLine: string | undefined): boolean {
	return (
		FENCE_RE.test(line) ||
		HEADING_RE.test(line) ||
		HR_RE.test(line) ||
		/^\s{0,3}>/.test(line) ||
		UL_ITEM_RE.test(line) ||
		OL_ITEM_RE.test(line) ||
		(line.includes("|") &&
			nextLine !== undefined &&
			TABLE_SEP_RE.test(nextLine))
	);
}

/**
 * Parses a Markdown block string into structured GFM block AST nodes.
 */
export function parseMarkdownBlock(
	blockText: string,
): readonly MarkdownBlock[] {
	const lines = blockText.replace(/\r\n?/g, "\n").split("\n");
	const blocks: MarkdownBlock[] = [];
	let i = 0;

	while (i < lines.length) {
		const line = lines[i] ?? "";
		if (line.trim().length === 0) {
			i++;
			continue;
		}

		// 1. Fenced code block
		const fenceMatch = FENCE_RE.exec(line);
		if (fenceMatch !== null && fenceMatch[2] !== undefined) {
			const fChar = fenceMatch[2][0] ?? "`";
			const fLen = fenceMatch[2].length;
			const language = (fenceMatch[3] ?? "").trim().split(/\s+/)[0] ?? "";
			const codeLines: string[] = [];
			i++;
			while (i < lines.length) {
				const cur = lines[i] ?? "";
				if (isClosingFence(FENCE_RE.exec(cur), fChar, fLen)) {
					i++;
					break;
				}
				codeLines.push(cur);
				i++;
			}
			blocks.push({ type: "code", language, code: codeLines.join("\n") });
			continue;
		}

		// 2. ATX Heading
		const headingMatch = HEADING_RE.exec(line);
		if (headingMatch !== null && headingMatch[1] !== undefined) {
			const level = Math.min(6, Math.max(1, headingMatch[1].length)) as
				| 1
				| 2
				| 3
				| 4
				| 5
				| 6;
			blocks.push({
				type: "heading",
				level,
				text: (headingMatch[2] ?? "").trim(),
			});
			i++;
			continue;
		}

		// 3. Horizontal Rule
		if (HR_RE.test(line)) {
			blocks.push({ type: "hr" });
			i++;
			continue;
		}

		// 4. Blockquote
		if (/^\s{0,3}>/.test(line)) {
			const quoteLines: string[] = [];
			while (i < lines.length && /^\s{0,3}>/.test(lines[i] ?? "")) {
				quoteLines.push((lines[i] ?? "").replace(/^\s{0,3}>\s?/, ""));
				i++;
			}
			blocks.push({
				type: "blockquote",
				blocks: parseMarkdownBlock(quoteLines.join("\n")),
			});
			continue;
		}

		// 5. GFM Table
		const nextLine = lines[i + 1];
		if (
			line.includes("|") &&
			nextLine !== undefined &&
			TABLE_SEP_RE.test(nextLine)
		) {
			const headers = splitTableRow(line);
			const alignments = parseTableAlignments(nextLine);
			const rows: string[][] = [];
			i += 2;
			while (i < lines.length) {
				const rowLine = lines[i] ?? "";
				if (rowLine.trim().length === 0 || !rowLine.includes("|")) {
					break;
				}
				const cells = splitTableRow(rowLine);
				while (cells.length < headers.length) {
					cells.push("");
				}
				rows.push(cells.slice(0, headers.length));
				i++;
			}
			blocks.push({ type: "table", headers, alignments, rows });
			continue;
		}

		// 6. Ordered / Unordered Lists (with nesting & GFM task checkboxes)
		const ulMatch = UL_ITEM_RE.exec(line);
		const olMatch = OL_ITEM_RE.exec(line);
		if (ulMatch !== null || olMatch !== null) {
			const ordered = olMatch !== null;
			const baseIndent = (ordered ? olMatch[1] : ulMatch?.[1])?.length ?? 0;
			const start = ordered ? Number.parseInt(olMatch[2] ?? "1", 10) : 1;
			const items: ListItemNode[] = [];

			while (i < lines.length) {
				const cur = lines[i] ?? "";
				const itemMatch = ordered ? OL_ITEM_RE.exec(cur) : UL_ITEM_RE.exec(cur);
				if (itemMatch === null || (itemMatch[1] ?? "").length !== baseIndent) {
					break;
				}

				let rawText = itemMatch[3] ?? "";
				let checked: boolean | undefined;
				if (!ordered) {
					const taskMatch = TASK_RE.exec(rawText);
					if (taskMatch !== null) {
						checked = (taskMatch[1] ?? "").toLowerCase() === "x";
						rawText = taskMatch[2] ?? "";
					}
				}

				i++;
				const nestedLines: string[] = [];
				while (i < lines.length) {
					const sub = lines[i] ?? "";
					const subIndent = /^(\s+)/.exec(sub)?.[1]?.length ?? 0;
					if (sub.trim().length === 0 || subIndent <= baseIndent) {
						break;
					}
					nestedLines.push(sub.slice(Math.min(subIndent, baseIndent + 2)));
					i++;
				}

				items.push({
					text: rawText,
					...(checked !== undefined ? { checked } : {}),
					...(nestedLines.length > 0
						? { children: parseMarkdownBlock(nestedLines.join("\n")) }
						: {}),
				});
			}

			blocks.push({ type: "list", ordered, start, items });
			continue;
		}

		// 7. Paragraph
		const paraLines: string[] = [line];
		i++;
		while (i < lines.length) {
			const cur = lines[i] ?? "";
			if (cur.trim().length === 0 || isBlockStarter(cur, lines[i + 1])) {
				break;
			}
			paraLines.push(cur);
			i++;
		}
		blocks.push({ type: "paragraph", text: paraLines.join("\n") });
	}

	return blocks;
}

function findMatching(
	text: string,
	openIdx: number,
	openCh: string,
	closeCh: string,
): number {
	let depth = 0;
	for (let i = openIdx; i < text.length; i++) {
		const ch = text[i];
		if (ch === "\\") {
			i++;
			continue;
		}
		if (ch === openCh) {
			depth++;
		} else if (ch === closeCh && --depth === 0) {
			return i;
		}
	}
	return -1;
}

/**
 * Parses inline GFM Markdown (code spans, bold, italic, strikethrough, links, images, hard breaks)
 * into a safe token array without emitting raw HTML.
 */
export function parseInlineMarkdown(text: string): readonly InlineToken[] {
	const tokens: InlineToken[] = [];
	let textBuf = "";
	let i = 0;

	const flushText = (): void => {
		if (textBuf.length > 0) {
			tokens.push({ type: "text", value: textBuf });
			textBuf = "";
		}
	};

	while (i < text.length) {
		const ch = text[i];

		if (ch === "\\") {
			const next = text[i + 1];
			if (next === "\n") {
				flushText();
				tokens.push({ type: "break" });
				i += 2;
				continue;
			}
			if (next !== undefined && /[\\`*_{}[\]()#+\-.!~|]/.test(next)) {
				textBuf += next;
				i += 2;
				continue;
			}
		}

		if (ch === "\n") {
			if (textBuf.endsWith("  ")) {
				textBuf = textBuf.slice(0, -2);
				flushText();
				tokens.push({ type: "break" });
			} else {
				textBuf += " ";
			}
			i++;
			continue;
		}

		if (ch === "`") {
			let run = 1;
			while (text[i + run] === "`") {
				run++;
			}
			const delim = "`".repeat(run);
			const closeIdx = text.indexOf(delim, i + run);
			if (closeIdx !== -1) {
				flushText();
				let inner = text.slice(i + run, closeIdx);
				if (inner.length >= 2 && inner.startsWith(" ") && inner.endsWith(" ")) {
					inner = inner.slice(1, -1);
				}
				tokens.push({ type: "code", value: inner });
				i = closeIdx + run;
				continue;
			}
		}

		// Image ![alt](src) or Link [label](href)
		const isImg = ch === "!" && text[i + 1] === "[";
		if (isImg || ch === "[") {
			const openB = isImg ? i + 1 : i;
			const closeB = findMatching(text, openB, "[", "]");
			if (closeB !== -1 && text[closeB + 1] === "(") {
				const closeP = findMatching(text, closeB + 1, "(", ")");
				if (closeP !== -1) {
					flushText();
					const label = text.slice(openB + 1, closeB);
					const target =
						text
							.slice(closeB + 2, closeP)
							.trim()
							.split(/\s+/)[0] ?? "";
					tokens.push(
						isImg
							? { type: "image", src: target, alt: label }
							: {
									type: "link",
									href: target,
									children: parseInlineMarkdown(label),
								},
					);
					i = closeP + 1;
					continue;
				}
			}
		}

		if (ch === "*" && text[i + 1] === "*" && text[i + 2] === "*") {
			const closeIdx = text.indexOf("***", i + 3);
			if (closeIdx > i + 3) {
				flushText();
				tokens.push({
					type: "strong",
					children: [
						{
							type: "em",
							children: parseInlineMarkdown(text.slice(i + 3, closeIdx)),
						},
					],
				});
				i = closeIdx + 3;
				continue;
			}
		}

		if (
			(ch === "*" && text[i + 1] === "*") ||
			(ch === "_" && text[i + 1] === "_")
		) {
			const marker = ch + ch;
			if (!(ch === "_" && isWordChar(text[i - 1]))) {
				const closeIdx = text.indexOf(marker, i + 2);
				if (
					closeIdx > i + 2 &&
					!(ch === "_" && isWordChar(text[closeIdx + 2]))
				) {
					flushText();
					tokens.push({
						type: "strong",
						children: parseInlineMarkdown(text.slice(i + 2, closeIdx)),
					});
					i = closeIdx + 2;
					continue;
				}
			}
		}

		if (ch === "~" && text[i + 1] === "~") {
			const closeIdx = text.indexOf("~~", i + 2);
			if (closeIdx > i + 2) {
				flushText();
				tokens.push({
					type: "del",
					children: parseInlineMarkdown(text.slice(i + 2, closeIdx)),
				});
				i = closeIdx + 2;
				continue;
			}
		}

		if (ch === "*" || ch === "_") {
			if (
				!(ch === "_" && isWordChar(text[i - 1])) &&
				text[i + 1] !== " " &&
				text[i + 1] !== ch
			) {
				let closeIdx = text.indexOf(ch, i + 1);
				while (
					closeIdx !== -1 &&
					((ch === "_" && isWordChar(text[closeIdx + 1])) ||
						text[closeIdx - 1] === "\\")
				) {
					closeIdx = text.indexOf(ch, closeIdx + 1);
				}
				if (closeIdx > i + 1) {
					flushText();
					tokens.push({
						type: "em",
						children: parseInlineMarkdown(text.slice(i + 1, closeIdx)),
					});
					i = closeIdx + 1;
					continue;
				}
			}
		}

		if (ch !== undefined) {
			textBuf += ch;
		}
		i++;
	}

	flushText();
	return tokens;
}
