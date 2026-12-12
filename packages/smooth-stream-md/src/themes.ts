import type {
	SmoothMarkdownThemeConfig,
	SmoothMarkdownThemeName,
} from "./types.js";

const CODE_BOX = "my-3 overflow-hidden rounded-lg border";
const CODE_HDR =
	"flex items-center justify-between border-b px-3 py-1.5 text-xs";
const CODE_LANG = "font-mono text-[11px] font-medium";
const COPY_BTN =
	"inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium transition-colors motion-reduce:transition-none";
const INLINE_CODE = "rounded px-1.5 py-0.5 font-mono text-[0.85em]";
const TBL_WRAP = "my-3 overflow-x-auto rounded-lg border";
const TH_BASE = "border-b px-3 py-2 font-semibold";
const BLOCKQUOTE = "my-3 border-l-2 pl-3.5";
const CURSOR_BAR =
	"ml-0.5 inline-block h-[1em] w-1.5 translate-y-[0.12em] rounded-xs align-baseline animate-pulse motion-reduce:animate-none";

const BASE_SHARED = {
	root: "text-sm leading-relaxed text-slate-800 dark:text-slate-200",
	paragraph: "my-2.5 first:mt-0 last:mb-0",
	h1: "mt-5 mb-2.5 text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 first:mt-0",
	h2: "mt-4 mb-2 text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100 first:mt-0",
	h3: "mt-3.5 mb-1.5 text-base font-semibold text-slate-900 dark:text-slate-100 first:mt-0",
	h4: "mt-3 mb-1 text-sm font-semibold text-slate-900 dark:text-slate-100 first:mt-0",
	h5: "mt-2.5 mb-1 text-xs font-semibold uppercase tracking-wide text-slate-700 dark:text-slate-300 first:mt-0",
	h6: "mt-2 mb-1 text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400 first:mt-0",
	strong: "font-semibold text-slate-950 dark:text-white",
	em: "italic",
	del: "line-through opacity-75",
	codePre:
		"overflow-x-auto p-3.5 font-mono text-xs leading-relaxed text-slate-900 dark:text-slate-100",
	hr: "my-4 border-0 border-t border-slate-200 dark:border-slate-800",
	ul: "my-2.5 list-disc space-y-1 pl-5",
	ol: "my-2.5 list-decimal space-y-1 pl-5",
	li: "leading-relaxed",
	taskCheckbox:
		"mr-2 h-3.5 w-3.5 rounded border-slate-300 align-middle accent-cyan-500 dark:border-slate-700",
	table: "w-full border-collapse text-left text-xs",
	td: "border-b border-slate-100 px-3 py-2 text-slate-700 dark:border-slate-800/70 dark:text-slate-300",
	tr: "last:[&>td]:border-b-0",
	image:
		"my-3 max-w-full rounded-lg border border-slate-200 dark:border-slate-800",
} as const;

export const minimalMarkdownTheme: SmoothMarkdownThemeConfig = {
	...BASE_SHARED,
	name: "minimal",
	inlineCode: `${INLINE_CODE} bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-100`,
	codeBlock: `${CODE_BOX} border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950`,
	codeHeader: `${CODE_HDR} border-slate-200 bg-slate-100/80 dark:border-slate-800 dark:bg-slate-900`,
	codeLang: `${CODE_LANG} text-slate-600 dark:text-slate-400`,
	copyButton: `${COPY_BTN} text-slate-600 hover:bg-slate-200 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100`,
	blockquote: `${BLOCKQUOTE} border-slate-300 text-slate-600 dark:border-slate-700 dark:text-slate-400`,
	tableWrapper: `${TBL_WRAP} border-slate-200 dark:border-slate-800`,
	thead: "bg-slate-100/80 dark:bg-slate-900",
	th: `${TH_BASE} border-slate-200 text-slate-900 dark:border-slate-800 dark:text-slate-100`,
	link: "font-medium text-cyan-700 underline decoration-cyan-500/40 underline-offset-2 hover:decoration-cyan-500 dark:text-cyan-400",
	cursor: `${CURSOR_BAR} bg-slate-700 dark:bg-slate-300`,
};

export const deepseekMarkdownTheme: SmoothMarkdownThemeConfig = {
	...BASE_SHARED,
	name: "deepseek",
	inlineCode: `${INLINE_CODE} bg-sky-50 text-sky-900 dark:bg-sky-950/70 dark:text-sky-200`,
	codeBlock: `${CODE_BOX} border-sky-200 bg-slate-50 dark:border-sky-900/60 dark:bg-slate-950`,
	codeHeader: `${CODE_HDR} border-sky-200 bg-sky-50/70 dark:border-sky-900/60 dark:bg-sky-950/50`,
	codeLang: `${CODE_LANG} text-sky-700 dark:text-sky-300`,
	copyButton: `${COPY_BTN} text-sky-700 hover:bg-sky-100 dark:text-sky-300 dark:hover:bg-sky-900/60`,
	blockquote: `${BLOCKQUOTE} border-sky-400 text-slate-600 dark:border-sky-500/70 dark:text-slate-400`,
	tableWrapper: `${TBL_WRAP} border-sky-200 dark:border-sky-900/60`,
	thead: "bg-sky-50/70 dark:bg-sky-950/40",
	th: `${TH_BASE} border-sky-200 text-slate-900 dark:border-sky-900/60 dark:text-sky-100`,
	link: "font-medium text-sky-700 underline decoration-sky-500/40 underline-offset-2 hover:decoration-sky-500 dark:text-sky-400",
	cursor: `${CURSOR_BAR} bg-sky-500 dark:bg-sky-400`,
};

export const chatgptMarkdownTheme: SmoothMarkdownThemeConfig = {
	...BASE_SHARED,
	name: "chatgpt",
	root: "text-[15px] leading-7 text-neutral-800 dark:text-neutral-200",
	paragraph: "my-3 first:mt-0 last:mb-0",
	inlineCode: `${INLINE_CODE} bg-neutral-100 text-neutral-900 dark:bg-neutral-800 dark:text-neutral-100`,
	codeBlock: `${CODE_BOX} rounded-xl border-neutral-200 bg-neutral-950 text-neutral-100 dark:border-neutral-800`,
	codeHeader: `${CODE_HDR} border-neutral-800 bg-neutral-900`,
	codeLang: `${CODE_LANG} text-neutral-400`,
	copyButton: `${COPY_BTN} text-neutral-300 hover:bg-neutral-800 hover:text-white`,
	codePre:
		"overflow-x-auto p-3.5 font-mono text-xs leading-relaxed text-neutral-100",
	blockquote: `${BLOCKQUOTE} border-neutral-300 text-neutral-600 dark:border-neutral-700 dark:text-neutral-400`,
	tableWrapper: `${TBL_WRAP} rounded-xl border-neutral-200 dark:border-neutral-800`,
	thead: "bg-neutral-50 dark:bg-neutral-900",
	th: `${TH_BASE} border-neutral-200 text-neutral-900 dark:border-neutral-800 dark:text-neutral-100`,
	td: "border-b border-neutral-100 px-3 py-2 text-neutral-700 dark:border-neutral-800/70 dark:text-neutral-300",
	link: "font-medium text-neutral-900 underline decoration-neutral-400 underline-offset-2 hover:decoration-neutral-900 dark:text-white dark:decoration-neutral-500",
	cursor:
		"ml-1 inline-block h-3 w-3 translate-y-[0.08em] rounded-full bg-neutral-800 align-baseline animate-pulse motion-reduce:animate-none dark:bg-neutral-200",
};

export const claudeMarkdownTheme: SmoothMarkdownThemeConfig = {
	...BASE_SHARED,
	name: "claude",
	root: "text-[15px] leading-7 text-stone-800 dark:text-stone-200",
	paragraph: "my-3 first:mt-0 last:mb-0",
	inlineCode: `${INLINE_CODE} bg-stone-200/70 text-stone-900 dark:bg-stone-800 dark:text-amber-100`,
	codeBlock: `${CODE_BOX} rounded-xl border-stone-200 bg-stone-50 dark:border-stone-800 dark:bg-stone-950`,
	codeHeader: `${CODE_HDR} border-stone-200 bg-stone-100 dark:border-stone-800 dark:bg-stone-900`,
	codeLang: `${CODE_LANG} text-stone-600 dark:text-stone-400`,
	copyButton: `${COPY_BTN} text-stone-600 hover:bg-stone-200 hover:text-stone-900 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-100`,
	codePre:
		"overflow-x-auto p-3.5 font-mono text-xs leading-relaxed text-stone-900 dark:text-stone-100",
	blockquote: `${BLOCKQUOTE} rounded-r-lg border-amber-600/60 bg-stone-100/70 py-2 pr-3 text-stone-700 dark:border-amber-500/50 dark:bg-stone-900/60 dark:text-stone-300`,
	tableWrapper: `${TBL_WRAP} rounded-xl border-stone-200 dark:border-stone-800`,
	thead: "bg-stone-100/80 dark:bg-stone-900",
	th: `${TH_BASE} border-stone-200 text-stone-900 dark:border-stone-800 dark:text-stone-100`,
	td: "border-b border-stone-100 px-3 py-2 text-stone-700 dark:border-stone-800/70 dark:text-stone-300",
	link: "font-medium text-amber-800 underline decoration-amber-600/40 underline-offset-2 hover:decoration-amber-700 dark:text-amber-300",
	cursor: `${CURSOR_BAR} bg-amber-600 dark:bg-amber-400`,
};

export const geminiMarkdownTheme: SmoothMarkdownThemeConfig = {
	...BASE_SHARED,
	name: "gemini",
	root: "text-[15px] leading-relaxed text-slate-800 dark:text-slate-200",
	inlineCode: `${INLINE_CODE} bg-indigo-50 text-indigo-950 dark:bg-indigo-950/60 dark:text-indigo-200`,
	codeBlock: `${CODE_BOX} rounded-xl border-indigo-200 bg-slate-50 dark:border-indigo-900/60 dark:bg-slate-950`,
	codeHeader: `${CODE_HDR} border-indigo-200 bg-indigo-50/70 dark:border-indigo-900/60 dark:bg-indigo-950/40`,
	codeLang: `${CODE_LANG} text-indigo-700 dark:text-indigo-300`,
	copyButton: `${COPY_BTN} text-indigo-700 hover:bg-indigo-100 dark:text-indigo-300 dark:hover:bg-indigo-900/60`,
	blockquote: `${BLOCKQUOTE} border-indigo-400 text-slate-600 dark:border-indigo-500/70 dark:text-slate-300`,
	tableWrapper: `${TBL_WRAP} rounded-xl border-indigo-200 dark:border-indigo-900/60`,
	thead: "bg-indigo-50/60 dark:bg-indigo-950/40",
	th: `${TH_BASE} border-indigo-200 text-slate-900 dark:border-indigo-900/60 dark:text-indigo-100`,
	link: "font-medium text-indigo-700 underline decoration-indigo-400/50 underline-offset-2 hover:decoration-indigo-600 dark:text-indigo-300",
	cursor: `${CURSOR_BAR} bg-indigo-500 dark:bg-indigo-400`,
};

export const perplexityMarkdownTheme: SmoothMarkdownThemeConfig = {
	...BASE_SHARED,
	name: "perplexity",
	inlineCode: `${INLINE_CODE} bg-teal-50 text-teal-950 dark:bg-teal-950/60 dark:text-teal-200`,
	codeBlock: `${CODE_BOX} border-teal-200 bg-slate-50 dark:border-teal-900/60 dark:bg-slate-950`,
	codeHeader: `${CODE_HDR} border-teal-200 bg-teal-50/70 dark:border-teal-900/60 dark:bg-teal-950/40`,
	codeLang: `${CODE_LANG} text-teal-700 dark:text-teal-300`,
	copyButton: `${COPY_BTN} text-teal-700 hover:bg-teal-100 dark:text-teal-300 dark:hover:bg-teal-900/60`,
	blockquote: `${BLOCKQUOTE} border-teal-500 text-slate-600 dark:border-teal-400/70 dark:text-slate-300`,
	tableWrapper: `${TBL_WRAP} border-teal-200 dark:border-teal-900/60`,
	thead: "bg-teal-50/60 dark:bg-teal-950/40",
	th: `${TH_BASE} border-teal-200 text-slate-900 dark:border-teal-900/60 dark:text-teal-100`,
	link: "inline-flex items-center rounded bg-teal-50 px-1 py-0.5 text-[0.9em] font-medium text-teal-800 no-underline hover:bg-teal-100 dark:bg-teal-950/70 dark:text-teal-300",
	cursor: `${CURSOR_BAR} bg-teal-500 dark:bg-teal-400`,
};

/**
 * Map of all 6 built-in AI-inspired Markdown themes matching `@tailwolf-ui/ai-thought-box`.
 */
export const SMOOTH_MARKDOWN_THEMES: Readonly<
	Record<SmoothMarkdownThemeName, SmoothMarkdownThemeConfig>
> = {
	minimal: minimalMarkdownTheme,
	deepseek: deepseekMarkdownTheme,
	chatgpt: chatgptMarkdownTheme,
	claude: claudeMarkdownTheme,
	gemini: geminiMarkdownTheme,
	perplexity: perplexityMarkdownTheme,
};
