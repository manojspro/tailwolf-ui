import type { AiPromptThemeConfig, AiPromptThemeName } from "./types.js";

const FORM_BASE =
	"relative flex flex-col border transition-colors motion-reduce:transition-none";
const TEXTAREA_BASE =
	"w-full resize-none bg-transparent px-3.5 pt-3 pb-1.5 text-base sm:text-sm leading-relaxed outline-none disabled:cursor-not-allowed disabled:opacity-60";
const BTN_BASE =
	"inline-flex h-8 w-8 shrink-0 items-center justify-center transition-colors motion-reduce:transition-none disabled:cursor-not-allowed disabled:opacity-40";
const SLASH_MENU_BASE =
	"absolute inset-x-0 bottom-full z-20 mb-2 max-h-56 overflow-y-auto border p-1 shadow-lg";
const SLASH_ITEM_BASE =
	"flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors motion-reduce:transition-none";

const BASE_SHARED = {
	root: "relative w-full",
	formError:
		"border-red-400 ring-2 ring-red-500/20 dark:border-red-500/80 dark:ring-red-500/25",
	toolbar: "flex items-center justify-between gap-2 px-2.5 pb-2.5 pt-1",
	chipList: "flex flex-wrap gap-1.5 px-3 pt-2.5",
	chip: "inline-flex max-w-[200px] items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-100/80 px-2 py-1 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200",
	chipRemove:
		"ml-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-slate-500 hover:bg-slate-200 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-white",
	counter: "font-mono text-[11px] text-slate-500 dark:text-slate-400",
	errorText: "mt-1.5 px-1 text-xs text-red-600 dark:text-red-400",
	footerHint:
		"mt-1.5 px-1 text-center text-[11px] text-slate-500 dark:text-slate-400",
} as const;

export const minimalPromptTheme: AiPromptThemeConfig = {
	...BASE_SHARED,
	name: "minimal",
	form: `${FORM_BASE} rounded-2xl border-slate-200 bg-white focus-within:border-slate-400 focus-within:ring-2 focus-within:ring-slate-400/20 dark:border-slate-800 dark:bg-slate-950 dark:focus-within:border-slate-600`,
	formDragging:
		"border-slate-500 ring-2 ring-slate-400/30 dark:border-slate-400",
	textarea: `${TEXTAREA_BASE} text-slate-900 placeholder:text-slate-400 dark:text-slate-100 dark:placeholder:text-slate-500`,
	iconButton: `${BTN_BASE} rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100`,
	sendButton: `${BTN_BASE} rounded-lg bg-slate-900 text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-white`,
	stopButton: `${BTN_BASE} rounded-lg bg-slate-200 text-slate-900 hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700`,
	slashMenu: `${SLASH_MENU_BASE} rounded-xl border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950`,
	slashItem: `${SLASH_ITEM_BASE} text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-900`,
	slashItemActive: `${SLASH_ITEM_BASE} bg-slate-100 text-slate-950 dark:bg-slate-800 dark:text-white`,
	slashBadge:
		"rounded bg-slate-200/80 px-1.5 py-0.5 font-mono text-[10px] text-slate-600 dark:bg-slate-800 dark:text-slate-300",
};

export const deepseekPromptTheme: AiPromptThemeConfig = {
	...BASE_SHARED,
	name: "deepseek",
	form: `${FORM_BASE} rounded-2xl border-sky-200/80 bg-white focus-within:border-sky-500 focus-within:ring-2 focus-within:ring-sky-500/20 dark:border-sky-900/60 dark:bg-slate-950 dark:focus-within:border-sky-500`,
	formDragging: "border-sky-500 ring-2 ring-sky-500/30",
	textarea: `${TEXTAREA_BASE} text-slate-900 placeholder:text-slate-400 dark:text-slate-100 dark:placeholder:text-slate-500`,
	iconButton: `${BTN_BASE} rounded-lg text-sky-700 hover:bg-sky-50 dark:text-sky-300 dark:hover:bg-sky-950/60`,
	sendButton: `${BTN_BASE} rounded-full bg-sky-600 text-white hover:bg-sky-500 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400`,
	stopButton: `${BTN_BASE} rounded-full bg-sky-100 text-sky-900 hover:bg-sky-200 dark:bg-sky-950 dark:text-sky-200 dark:hover:bg-sky-900`,
	slashMenu: `${SLASH_MENU_BASE} rounded-xl border-sky-200 bg-white dark:border-sky-900/70 dark:bg-slate-950`,
	slashItem: `${SLASH_ITEM_BASE} text-slate-700 hover:bg-sky-50 dark:text-slate-300 dark:hover:bg-sky-950/50`,
	slashItemActive: `${SLASH_ITEM_BASE} bg-sky-50 text-sky-950 dark:bg-sky-950/80 dark:text-sky-100`,
	slashBadge:
		"rounded bg-sky-100 px-1.5 py-0.5 font-mono text-[10px] text-sky-700 dark:bg-sky-950 dark:text-sky-300",
};

export const chatgptPromptTheme: AiPromptThemeConfig = {
	...BASE_SHARED,
	name: "chatgpt",
	form: `${FORM_BASE} rounded-3xl border-neutral-200 bg-white shadow-sm focus-within:border-neutral-400 dark:border-neutral-800 dark:bg-neutral-900 dark:focus-within:border-neutral-600`,
	formDragging:
		"border-neutral-500 ring-2 ring-neutral-400/30 dark:border-neutral-400",
	textarea: `${TEXTAREA_BASE} px-4 pt-3.5 text-neutral-900 placeholder:text-neutral-400 dark:text-neutral-100 dark:placeholder:text-neutral-500`,
	iconButton: `${BTN_BASE} rounded-full text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white`,
	sendButton: `${BTN_BASE} rounded-full bg-neutral-950 text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200`,
	stopButton: `${BTN_BASE} rounded-full bg-neutral-200 text-neutral-950 hover:bg-neutral-300 dark:bg-neutral-700 dark:text-white dark:hover:bg-neutral-600`,
	chip: "inline-flex max-w-[200px] items-center gap-1.5 rounded-xl border border-neutral-200 bg-neutral-100 px-2.5 py-1 text-xs text-neutral-800 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200",
	slashMenu: `${SLASH_MENU_BASE} rounded-2xl border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900`,
	slashItem: `${SLASH_ITEM_BASE} text-neutral-700 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800`,
	slashItemActive: `${SLASH_ITEM_BASE} bg-neutral-100 text-neutral-950 dark:bg-neutral-800 dark:text-white`,
	slashBadge:
		"rounded-full bg-neutral-200 px-2 py-0.5 font-mono text-[10px] text-neutral-700 dark:bg-neutral-700 dark:text-neutral-200",
};

export const claudePromptTheme: AiPromptThemeConfig = {
	...BASE_SHARED,
	name: "claude",
	form: `${FORM_BASE} rounded-2xl border-stone-200 bg-stone-50/90 shadow-xs focus-within:border-amber-600/60 focus-within:ring-2 focus-within:ring-amber-600/15 dark:border-stone-800 dark:bg-stone-950 dark:focus-within:border-amber-500/70`,
	formDragging: "border-amber-600 ring-2 ring-amber-500/25",
	textarea: `${TEXTAREA_BASE} text-stone-900 placeholder:text-stone-400 dark:text-stone-100 dark:placeholder:text-stone-500`,
	iconButton: `${BTN_BASE} rounded-lg text-stone-500 hover:bg-stone-200/70 hover:text-stone-900 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-100`,
	sendButton: `${BTN_BASE} rounded-xl bg-amber-700 text-white hover:bg-amber-600 dark:bg-amber-600 dark:text-white dark:hover:bg-amber-500`,
	stopButton: `${BTN_BASE} rounded-xl bg-stone-200 text-stone-900 hover:bg-stone-300 dark:bg-stone-800 dark:text-stone-100 dark:hover:bg-stone-700`,
	chip: "inline-flex max-w-[200px] items-center gap-1.5 rounded-lg border border-stone-200 bg-stone-100 px-2 py-1 text-xs text-stone-800 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200",
	slashMenu: `${SLASH_MENU_BASE} rounded-xl border-stone-200 bg-stone-50 dark:border-stone-800 dark:bg-stone-950`,
	slashItem: `${SLASH_ITEM_BASE} text-stone-700 hover:bg-stone-200/60 dark:text-stone-300 dark:hover:bg-stone-900`,
	slashItemActive: `${SLASH_ITEM_BASE} bg-amber-100/70 text-stone-950 dark:bg-stone-800 dark:text-amber-100`,
	slashBadge:
		"rounded bg-amber-100 px-1.5 py-0.5 font-mono text-[10px] text-amber-800 dark:bg-amber-950 dark:text-amber-300",
};

export const geminiPromptTheme: AiPromptThemeConfig = {
	...BASE_SHARED,
	name: "gemini",
	form: `${FORM_BASE} rounded-3xl border-indigo-200/80 bg-white shadow-sm focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/20 dark:border-indigo-900/60 dark:bg-slate-950 dark:focus-within:border-indigo-400`,
	formDragging: "border-indigo-500 ring-2 ring-indigo-500/30",
	textarea: `${TEXTAREA_BASE} px-4 pt-3.5 text-slate-900 placeholder:text-slate-400 dark:text-slate-100 dark:placeholder:text-slate-500`,
	iconButton: `${BTN_BASE} rounded-full text-indigo-600 hover:bg-indigo-50 dark:text-indigo-300 dark:hover:bg-indigo-950/60`,
	sendButton: `${BTN_BASE} rounded-full bg-indigo-600 text-white hover:bg-indigo-500 dark:bg-indigo-500 dark:text-white dark:hover:bg-indigo-400`,
	stopButton: `${BTN_BASE} rounded-full bg-indigo-100 text-indigo-900 hover:bg-indigo-200 dark:bg-indigo-950 dark:text-indigo-200 dark:hover:bg-indigo-900`,
	slashMenu: `${SLASH_MENU_BASE} rounded-2xl border-indigo-200 bg-white dark:border-indigo-900/70 dark:bg-slate-950`,
	slashItem: `${SLASH_ITEM_BASE} text-slate-700 hover:bg-indigo-50 dark:text-slate-300 dark:hover:bg-indigo-950/50`,
	slashItemActive: `${SLASH_ITEM_BASE} bg-indigo-50 text-indigo-950 dark:bg-indigo-950/80 dark:text-indigo-100`,
	slashBadge:
		"rounded-full bg-indigo-100 px-2 py-0.5 font-mono text-[10px] text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300",
};

export const perplexityPromptTheme: AiPromptThemeConfig = {
	...BASE_SHARED,
	name: "perplexity",
	form: `${FORM_BASE} rounded-2xl border-teal-200/80 bg-white focus-within:border-teal-500 focus-within:ring-2 focus-within:ring-teal-500/20 dark:border-teal-900/60 dark:bg-slate-950 dark:focus-within:border-teal-400`,
	formDragging: "border-teal-500 ring-2 ring-teal-500/30",
	textarea: `${TEXTAREA_BASE} text-slate-900 placeholder:text-slate-400 dark:text-slate-100 dark:placeholder:text-slate-500`,
	iconButton: `${BTN_BASE} rounded-lg text-teal-700 hover:bg-teal-50 dark:text-teal-300 dark:hover:bg-teal-950/60`,
	sendButton: `${BTN_BASE} rounded-full bg-teal-600 text-white hover:bg-teal-500 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400`,
	stopButton: `${BTN_BASE} rounded-full bg-teal-100 text-teal-900 hover:bg-teal-200 dark:bg-teal-950 dark:text-teal-200 dark:hover:bg-teal-900`,
	slashMenu: `${SLASH_MENU_BASE} rounded-xl border-teal-200 bg-white dark:border-teal-900/70 dark:bg-slate-950`,
	slashItem: `${SLASH_ITEM_BASE} text-slate-700 hover:bg-teal-50 dark:text-slate-300 dark:hover:bg-teal-950/50`,
	slashItemActive: `${SLASH_ITEM_BASE} bg-teal-50 text-teal-950 dark:bg-teal-950/80 dark:text-teal-100`,
	slashBadge:
		"rounded bg-teal-100 px-1.5 py-0.5 font-mono text-[10px] text-teal-800 dark:bg-teal-950 dark:text-teal-300",
};

/**
 * Map of all 6 built-in AI-inspired prompt themes matching `@tailwolf-ui/ai-thought-box`
 * and `@tailwolf-ui/smooth-stream-md`.
 */
export const AI_PROMPT_THEMES: Readonly<
	Record<AiPromptThemeName, AiPromptThemeConfig>
> = {
	minimal: minimalPromptTheme,
	deepseek: deepseekPromptTheme,
	chatgpt: chatgptPromptTheme,
	claude: claudePromptTheme,
	gemini: geminiPromptTheme,
	perplexity: perplexityPromptTheme,
};
