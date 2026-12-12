const SAFE_PROTOCOLS = new Set(["http", "https", "mailto"]);
const SCHEME_RE = /^([a-zA-Z][a-zA-Z0-9+.-]*):/;
const FENCE_OPEN_RE = /^\s{0,3}(`{3,}|~{3,})/;
const WORD_RE = /[A-Za-z0-9]/;

function stripControlChars(input: string): string {
	let out = "";
	for (let i = 0; i < input.length; i++) {
		const code = input.charCodeAt(i);
		if (code > 31 && code !== 127) {
			out += input[i];
		}
	}
	return out;
}

/**
 * Sanitizes a Markdown link or image URL.
 * Allows `http:`, `https:`, `mailto:`, fragment `#`, and relative paths.
 * Blocks `javascript:`, `data:`, `vbscript:`, `file:`, and protocol-relative `//` URLs.
 */
export function sanitizeMarkdownUrl(rawUrl: string): string | null {
	const cleaned = stripControlChars(rawUrl).trim();
	if (cleaned.length === 0 || cleaned.startsWith("//")) {
		return null;
	}
	if (/^(?:#|\.{0,2}\/|\?)/.test(cleaned)) {
		return cleaned;
	}
	const schemeMatch = SCHEME_RE.exec(cleaned);
	if (schemeMatch !== null) {
		return SAFE_PROTOCOLS.has((schemeMatch[1] ?? "").toLowerCase())
			? cleaned
			: null;
	}
	return cleaned;
}

const isWordChar = (ch: string | undefined): boolean =>
	ch !== undefined && WORD_RE.test(ch);

function repairPartialTableTail(text: string): string {
	const lines = text.split("\n");
	if (lines.length < 2) {
		return text;
	}

	const lastIdx = lines.length - 1;
	const lastLine = lines[lastIdx] ?? "";
	const prevLine = lines[lastIdx - 1] ?? "";

	if (
		prevLine.includes("|") &&
		lastLine.includes("-") &&
		/^\s*\|?[\s|:-]+$/.test(lastLine)
	) {
		const colCount = prevLine
			.trim()
			.replace(/^\|/, "")
			.replace(/\|$/, "")
			.split("|").length;
		const existingCols = lastLine
			.trim()
			.replace(/^\|/, "")
			.replace(/\|$/, "")
			.split("|");
		const fixedCols: string[] = [];
		for (let c = 0; c < colCount; c++) {
			const rawCol = (existingCols[c] ?? "").trim();
			const left = rawCol.startsWith(":") ? ":" : "";
			const right = rawCol.endsWith(":") && rawCol.length > 1 ? ":" : "";
			fixedCols.push(`${left}---${right}`);
		}
		lines[lastIdx] = `| ${fixedCols.join(" | ")} |`;
		return lines.join("\n");
	}

	return text;
}

function repairInlineTail(segment: string): string {
	if (/^\s*\|?[\s|:-]+\|?\s*$/.test(segment)) {
		return segment;
	}

	let text = segment;
	const partialImg = text.match(/!\[([^\]\n]*)(?:\]\([^)\n]*)?$/);
	if (partialImg !== null && partialImg.index !== undefined) {
		text = text.slice(0, partialImg.index);
	} else {
		const partialLink = text.match(/\[([^\]\n]+)\]\([^)\n]*$/);
		if (partialLink !== null && partialLink.index !== undefined) {
			text = `${text.slice(0, partialLink.index)}${partialLink[1] ?? ""}`;
		}
	}

	let inCodeTicks = 0;
	const stack: string[] = [];
	let i = 0;

	while (i < text.length) {
		const ch = text[i];

		if (inCodeTicks === 0 && ch === "\\") {
			i += 2;
			continue;
		}

		if (ch === "`") {
			let run = 1;
			while (text[i + run] === "`") {
				run++;
			}
			if (inCodeTicks === 0) {
				inCodeTicks = run;
			} else if (inCodeTicks === run) {
				inCodeTicks = 0;
			}
			i += run;
			continue;
		}

		if (inCodeTicks > 0) {
			i++;
			continue;
		}

		if (
			(i === 0 || text[i - 1] === "\n") &&
			(ch === "*" || ch === "-") &&
			text[i + 1] === " "
		) {
			i += 2;
			continue;
		}

		if (ch === "~" && text[i + 1] === "~") {
			if (stack[stack.length - 1] === "~~") {
				stack.pop();
			} else {
				stack.push("~~");
			}
			i += 2;
			continue;
		}

		if (ch === "*" || ch === "_") {
			let run = 1;
			while (text[i + run] === ch && run < 3) {
				run++;
			}
			if (ch === "_" && isWordChar(text[i - 1]) && isWordChar(text[i + run])) {
				i += run;
				continue;
			}
			const marker = ch.repeat(run);
			const existingIdx = stack.lastIndexOf(marker);
			if (existingIdx !== -1) {
				stack.splice(existingIdx, 1);
			} else if (
				run === 2 &&
				stack[stack.length - 1] === ch &&
				stack[stack.length - 2] === ch
			) {
				stack.pop();
				stack.pop();
			} else {
				stack.push(marker);
			}
			i += run;
			continue;
		}

		i++;
	}

	if (inCodeTicks > 0) {
		const ticks = "`".repeat(inCodeTicks);
		return text.endsWith(ticks)
			? text.slice(0, -ticks.length)
			: `${text}${ticks}`;
	}

	while (stack.length > 0) {
		const top = stack[stack.length - 1];
		if (top !== undefined && text.endsWith(top)) {
			text = text.slice(0, -top.length);
			stack.pop();
		} else {
			break;
		}
	}

	for (let s = stack.length - 1; s >= 0; s--) {
		text += stack[s] ?? "";
	}
	return text;
}

/**
 * Repairs incomplete Markdown constructs at the tail of a live LLM stream
 * (unclosed code fences, dangling inline formatting, partial links/images, and
 * in-progress GFM table separators) so streaming output renders without flicker.
 */
export function repairStreamingMarkdown(markdown: string): string {
	if (markdown.length === 0) {
		return markdown;
	}

	const normalized = markdown.replace(/\r\n?/g, "\n");
	const lines = normalized.split("\n");

	let openFenceChar: string | null = null;
	let openFenceLen = 0;
	let closedOnLastLine = false;

	for (let i = 0; i < lines.length; i++) {
		const line = lines[i] ?? "";
		const match = FENCE_OPEN_RE.exec(line);
		if (match !== null) {
			const seq = match[1] ?? "";
			const ch = seq[0] ?? "";
			if (openFenceChar === null) {
				openFenceChar = ch;
				openFenceLen = seq.length;
			} else if (
				ch === openFenceChar &&
				seq.length >= openFenceLen &&
				line.trim().length === seq.length
			) {
				openFenceChar = null;
				openFenceLen = 0;
				if (i === lines.length - 1) {
					closedOnLastLine = true;
				}
			}
		}
	}

	if (openFenceChar !== null) {
		const closingFence = openFenceChar.repeat(openFenceLen);
		return `${normalized}${normalized.endsWith("\n") ? "" : "\n"}${closingFence}`;
	}

	if (closedOnLastLine) {
		return normalized;
	}

	const tableFixed = repairPartialTableTail(normalized);
	const lastNewline = tableFixed.lastIndexOf("\n");
	if (lastNewline === -1) {
		return repairInlineTail(tableFixed);
	}

	return `${tableFixed.slice(0, lastNewline + 1)}${repairInlineTail(tableFixed.slice(lastNewline + 1))}`;
}
