import type { AiThoughtTheme, AiThoughtThemeConfig } from "./types.js";

/** Joins truthy class name strings with zero runtime dependencies. */
export function cn(
	...classes: ReadonlyArray<string | false | null | undefined>
): string {
	return classes.filter(Boolean).join(" ");
}

/** Ultra-clean neutral slate card built for high-density SaaS dashboards. */
export const minimalTheme: AiThoughtThemeConfig = {
	id: "minimal",
	root: "rounded-xl border border-slate-200 bg-slate-50/80 text-slate-800 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-200",
	trigger:
		"flex w-full items-center justify-between gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-sm transition-colors hover:bg-slate-100/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400/60 dark:hover:bg-slate-800/70",
	title: "font-medium text-slate-700 dark:text-slate-200",
	timer: "text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400",
	icon: "text-slate-500 dark:text-slate-400",
	chevron: "text-slate-400 dark:text-slate-500",
	content: "px-3.5 pb-3.5 pt-1",
	body: "border-t border-slate-200/80 pt-2.5 text-xs leading-relaxed text-slate-600 dark:border-slate-800 dark:text-slate-300",
	stepList:
		"mt-2 space-y-1.5 border-t border-slate-200/80 pt-2.5 dark:border-slate-800",
	step: "flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300",
	stepBadge:
		"rounded-md bg-slate-200/70 px-1.5 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300",
};

/** Classic vertical left quote-rail showing live step-by-step reasoning thoughts. */
export const deepseekTheme: AiThoughtThemeConfig = {
	id: "deepseek",
	root: "text-slate-700 dark:text-slate-300",
	trigger:
		"inline-flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-1.5 text-left text-xs font-medium text-slate-600 transition-colors hover:bg-slate-200/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/50 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:bg-slate-800",
	title: "font-medium text-slate-700 dark:text-slate-200",
	timer: "text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400",
	icon: "text-sky-600 dark:text-sky-400",
	chevron: "text-slate-400 dark:text-slate-500",
	content:
		"mt-2 ml-1.5 border-l-2 border-slate-300 pl-3.5 dark:border-slate-700",
	body: "text-xs leading-relaxed text-slate-500 dark:text-slate-400",
	stepList: "mt-2 space-y-1.5",
	step: "flex items-start gap-2 text-xs text-slate-500 dark:text-slate-400",
	stepBadge:
		"rounded bg-sky-100/80 px-1.5 py-0.5 text-[11px] font-medium text-sky-700 dark:bg-sky-950/80 dark:text-sky-300",
};

/** Minimal sleek inline disclosure row with crisp muted typography. */
export const chatgptTheme: AiThoughtThemeConfig = {
	id: "chatgpt",
	root: "text-neutral-700 dark:text-neutral-300",
	trigger:
		"group inline-flex items-center gap-1.5 rounded-md py-1 pr-2 text-left text-sm text-neutral-500 transition-colors hover:text-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/60 dark:text-neutral-400 dark:hover:text-neutral-100",
	title: "font-medium",
	timer: "text-xs tabular-nums text-neutral-400 dark:text-neutral-500",
	icon: "text-neutral-400 dark:text-neutral-500",
	chevron:
		"text-neutral-400 transition-colors group-hover:text-neutral-600 dark:text-neutral-500 dark:group-hover:text-neutral-300",
	content: "mt-1.5 pl-4",
	body: "text-xs leading-relaxed text-neutral-500 dark:text-neutral-400",
	stepList: "mt-2 space-y-1.5",
	step: "flex items-start gap-2 text-xs text-neutral-500 dark:text-neutral-400",
	stepBadge:
		"rounded-full bg-neutral-100 px-2 py-0.5 text-[11px] text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300",
};

/** Warm editorial paper surface with gentle rounded borders and calm readability. */
export const claudeTheme: AiThoughtThemeConfig = {
	id: "claude",
	root: "rounded-2xl border border-stone-200/90 bg-stone-50/90 text-stone-800 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-stone-800 dark:bg-stone-900/75 dark:text-stone-200",
	trigger:
		"flex w-full items-center justify-between gap-3 rounded-2xl px-4 py-3 text-left text-sm transition-colors hover:bg-stone-100/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600/40 dark:hover:bg-stone-800/60",
	title: "font-medium tracking-tight text-stone-700 dark:text-stone-200",
	timer: "text-xs font-mono tabular-nums text-stone-500 dark:text-stone-400",
	icon: "text-amber-700/80 dark:text-amber-400/90",
	chevron: "text-stone-400 dark:text-stone-500",
	content: "px-4 pb-4",
	body: "rounded-xl border border-stone-200/70 bg-white/75 p-3 text-xs leading-relaxed text-stone-600 dark:border-stone-800/90 dark:bg-stone-950/50 dark:text-stone-300",
	stepList: "mt-2.5 space-y-2",
	step: "flex items-start gap-2 text-xs text-stone-600 dark:text-stone-300",
	stepBadge:
		"rounded-full border border-stone-200 bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-stone-600 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-300",
};

/** Subtle animated sparkle icon with soft shimmering thinking status bar. */
export const geminiTheme: AiThoughtThemeConfig = {
	id: "gemini",
	root: "relative overflow-hidden rounded-2xl border border-indigo-200/70 bg-gradient-to-b from-indigo-50/50 to-white text-slate-800 dark:border-indigo-500/25 dark:from-indigo-950/35 dark:to-slate-950/80 dark:text-slate-200",
	trigger:
		"flex w-full items-center justify-between gap-2.5 px-4 py-3 text-left text-sm transition-colors hover:bg-indigo-50/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50 dark:hover:bg-indigo-950/40",
	title: "font-medium text-slate-800 dark:text-slate-100",
	timer:
		"text-xs font-mono tabular-nums text-indigo-600/80 dark:text-indigo-300/80",
	icon: "text-indigo-500 dark:text-indigo-400",
	chevron: "text-indigo-400 dark:text-indigo-400/80",
	content: "px-4 pb-4 pt-0.5",
	body: "text-xs leading-relaxed text-slate-600 dark:text-slate-300",
	stepList: "mt-2.5 space-y-1.5",
	step: "flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300",
	stepBadge:
		"rounded-full bg-indigo-100/80 px-2 py-0.5 text-[11px] font-medium text-indigo-700 dark:bg-indigo-900/60 dark:text-indigo-200",
	shimmerBar:
		"h-0.5 w-full bg-gradient-to-r from-sky-400 via-indigo-500 to-cyan-400 animate-pulse motion-reduce:animate-none",
};

/** Structured research checklist with compact source and tool status pills. */
export const perplexityTheme: AiThoughtThemeConfig = {
	id: "perplexity",
	root: "rounded-xl border border-teal-200/70 bg-white text-slate-800 dark:border-teal-900/70 dark:bg-slate-950 dark:text-slate-200",
	trigger:
		"flex w-full items-center justify-between gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-sm transition-colors hover:bg-teal-50/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/50 dark:hover:bg-teal-950/30",
	title: "font-semibold tracking-tight text-slate-800 dark:text-slate-100",
	timer:
		"text-xs font-mono tabular-nums text-teal-700/80 dark:text-teal-300/80",
	icon: "text-teal-600 dark:text-teal-400",
	chevron: "text-slate-400 dark:text-slate-500",
	content: "px-3.5 pb-3.5 pt-1",
	body: "mb-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300",
	stepList:
		"space-y-2 border-t border-slate-100 pt-2.5 dark:border-slate-800/90",
	step: "flex items-start gap-2.5 rounded-lg bg-slate-50/90 px-2.5 py-2 text-xs text-slate-700 dark:bg-slate-900/80 dark:text-slate-200",
	stepBadge:
		"rounded-full border border-teal-200 bg-teal-50 px-2 py-0.5 text-[11px] font-medium text-teal-700 dark:border-teal-800 dark:bg-teal-950/80 dark:text-teal-300",
};

/** Lookup map for all 6 built-in AI-inspired visual themes. */
export const AI_THOUGHT_THEMES: Readonly<
	Record<AiThoughtTheme, AiThoughtThemeConfig>
> = {
	minimal: minimalTheme,
	deepseek: deepseekTheme,
	chatgpt: chatgptTheme,
	claude: claudeTheme,
	gemini: geminiTheme,
	perplexity: perplexityTheme,
};
