import type {
  MorphButtonSize,
  MorphButtonVariant,
  MorphButtonVariantConfig,
} from "./types.js";

/** Joins truthy class names into a single string. */
export function cn(
  ...parts: ReadonlyArray<string | false | null | undefined>
): string {
  return parts.filter(Boolean).join(" ");
}

const OK =
  "bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-600 dark:bg-emerald-500 dark:text-slate-950 dark:border-emerald-500";
const ERR =
  "bg-rose-600 text-white border-rose-600 hover:bg-rose-600 ring-2 ring-rose-500/35 dark:bg-rose-500 dark:text-white dark:border-rose-500";
const UNDO =
  "bg-amber-500 text-slate-950 border-amber-500 hover:bg-amber-400 dark:bg-amber-400 dark:text-slate-950 dark:border-amber-400";
const BAR = "bg-slate-950/25 dark:bg-slate-950/35";

/** Built-in size utility classes. */
export const MORPH_BUTTON_SIZES: Readonly<Record<MorphButtonSize, string>> = {
  xs: "h-6 px-2 text-xs gap-1.2 rounded-md",
  sm: "h-8 px-3 text-xs gap-1.5 rounded-lg",
  md: "h-10 px-4 text-sm gap-2 rounded-xl",
  lg: "h-12 px-5 text-base gap-2.5 rounded-xl",
};

/** High-contrast primary CTA (default). */
export const solidMorphVariant: MorphButtonVariantConfig = {
  name: "solid",
  base: "bg-slate-900 text-white border-slate-900 hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:border-white dark:hover:bg-slate-200",
  success: OK,
  error: ERR,
  undo: UNDO,
  progressBar: BAR,
};

/** Clean SaaS hairline outline button. */
export const outlineMorphVariant: MorphButtonVariantConfig = {
  name: "outline",
  base: "bg-transparent text-slate-900 border-slate-300 hover:bg-slate-100 dark:text-slate-100 dark:border-white/15 dark:hover:bg-white/10",
  success: OK,
  error: ERR,
  undo: UNDO,
  progressBar: BAR,
};

/** Minimal toolbar / copy-icon surface. */
export const ghostMorphVariant: MorphButtonVariantConfig = {
  name: "ghost",
  base: "bg-transparent text-slate-700 border-transparent hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/10",
  success:
    "bg-emerald-500/15 text-emerald-700 border-emerald-500/30 dark:text-emerald-300",
  error: "bg-rose-500/15 text-rose-700 border-rose-500/30 dark:text-rose-300",
  undo: "bg-amber-500/20 text-amber-800 border-amber-500/40 dark:text-amber-200",
  progressBar: "bg-amber-500/40",
};

/** Subtle tinted surface for secondary actions. */
export const softMorphVariant: MorphButtonVariantConfig = {
  name: "soft",
  base: "bg-slate-100 text-slate-900 border-slate-200/80 hover:bg-slate-200/80 dark:bg-white/10 dark:text-slate-100 dark:border-white/10 dark:hover:bg-white/15",
  success: OK,
  error: ERR,
  undo: UNDO,
  progressBar: BAR,
};

/** High-impact CTA with pure-CSS hover sheen/glow (0 KB JS). */
export const glowMorphVariant: MorphButtonVariantConfig = {
  name: "glow",
  base: "bg-slate-950 text-white border-cyan-400/50 shadow-[0_0_20px_-6px_rgba(34,211,238,0.65)] hover:shadow-[0_0_28px_-4px_rgba(34,211,238,0.85)] hover:border-cyan-300 dark:bg-slate-900 dark:text-cyan-50",
  success: OK,
  error: ERR,
  undo: UNDO,
  progressBar: BAR,
};

/** Destructive rose/red variant that pairs naturally with `undoDurationMs`. */
export const dangerMorphVariant: MorphButtonVariantConfig = {
  name: "danger",
  base: "bg-rose-600 text-white border-rose-600 hover:bg-rose-500 dark:bg-rose-500 dark:text-white dark:border-rose-500 dark:hover:bg-rose-400",
  success: OK,
  error: ERR,
  undo: UNDO,
  progressBar: BAR,
};

/** Lookup map of all 6 built-in visual variants. */
export const MORPH_BUTTON_VARIANTS: Readonly<
  Record<MorphButtonVariant, MorphButtonVariantConfig>
> = {
  solid: solidMorphVariant,
  outline: outlineMorphVariant,
  ghost: ghostMorphVariant,
  soft: softMorphVariant,
  glow: glowMorphVariant,
  danger: dangerMorphVariant,
};
