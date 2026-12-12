import type { ReactNode, RefObject } from "react";

/**
 * Built-in AI-inspired theme names matching `@tailwolf-ui/ai-thought-box`.
 */
export type SmoothMarkdownThemeName =
	| "minimal"
	| "deepseek"
	| "chatgpt"
	| "claude"
	| "gemini"
	| "perplexity";

/**
 * Static Tailwind CSS utility classes for every visual slot of `<SmoothStreamMD/>`.
 */
export interface SmoothMarkdownThemeConfig {
	readonly name: string;
	readonly root: string;
	readonly paragraph: string;
	readonly h1: string;
	readonly h2: string;
	readonly h3: string;
	readonly h4: string;
	readonly h5: string;
	readonly h6: string;
	readonly strong: string;
	readonly em: string;
	readonly del: string;
	readonly inlineCode: string;
	readonly codeBlock: string;
	readonly codeHeader: string;
	readonly codeLang: string;
	readonly copyButton: string;
	readonly codePre: string;
	readonly blockquote: string;
	readonly hr: string;
	readonly ul: string;
	readonly ol: string;
	readonly li: string;
	readonly taskCheckbox: string;
	readonly tableWrapper: string;
	readonly table: string;
	readonly thead: string;
	readonly th: string;
	readonly td: string;
	readonly tr: string;
	readonly link: string;
	readonly image: string;
	readonly cursor: string;
}

/**
 * Optional slot-level Tailwind class overrides merged onto the active theme.
 */
export interface SmoothMarkdownClassNames {
	readonly root?: string;
	readonly paragraph?: string;
	readonly heading?: string;
	readonly codeBlock?: string;
	readonly inlineCode?: string;
	readonly table?: string;
	readonly blockquote?: string;
	readonly list?: string;
	readonly link?: string;
	readonly cursor?: string;
}

/**
 * Props passed to `renderCodeBlock` or `components.codeBlock` for custom syntax highlighters (e.g. Shiki, Prism).
 */
export interface SmoothCodeBlockProps {
	readonly code: string;
	readonly language: string;
	readonly isStreaming: boolean;
	readonly theme: SmoothMarkdownThemeConfig;
	readonly className?: string;
	readonly copyLabel?: string;
	readonly copiedLabel?: string;
}

/**
 * Props passed to custom heading renderers.
 */
export interface SmoothHeadingProps {
	readonly level: 1 | 2 | 3 | 4 | 5 | 6;
	readonly children: ReactNode;
	readonly className: string;
}

/**
 * Props passed to custom link renderers (URL is already sanitized).
 */
export interface SmoothLinkProps {
	readonly href: string;
	readonly children: ReactNode;
	readonly target?: "_blank" | "_self";
	readonly rel?: string;
	readonly className: string;
}

/**
 * Props passed to custom image renderers (URL is already sanitized).
 */
export interface SmoothImageProps {
	readonly src: string;
	readonly alt: string;
	readonly className: string;
}

/**
 * Props passed to custom table renderers.
 */
export interface SmoothTableProps {
	readonly children: ReactNode;
	readonly wrapperClassName: string;
	readonly tableClassName: string;
}

/**
 * Props passed to custom blockquote renderers.
 */
export interface SmoothBlockquoteProps {
	readonly children: ReactNode;
	readonly className: string;
}

/**
 * Props passed to custom paragraph renderers.
 */
export interface SmoothParagraphProps {
	readonly children: ReactNode;
	readonly className: string;
}

/**
 * Optional element render overrides for advanced customization.
 */
export interface SmoothMarkdownComponents {
	readonly codeBlock?: (props: SmoothCodeBlockProps) => ReactNode;
	readonly heading?: (props: SmoothHeadingProps) => ReactNode;
	readonly link?: (props: SmoothLinkProps) => ReactNode;
	readonly image?: (props: SmoothImageProps) => ReactNode;
	readonly table?: (props: SmoothTableProps) => ReactNode;
	readonly blockquote?: (props: SmoothBlockquoteProps) => ReactNode;
	readonly paragraph?: (props: SmoothParagraphProps) => ReactNode;
}

/**
 * Custom labels for the built-in fenced code block copy button.
 */
export interface SmoothCopyLabels {
	readonly copy?: string;
	readonly copied?: string;
}

/**
 * Public props for `<SmoothStreamMD/>`.
 */
export interface SmoothStreamMDProps {
	/** Raw Markdown string (partial while streaming, or complete). */
	readonly content: string;
	/** Enables live stream-repair mode and optional streaming caret. Defaults to `false`. */
	readonly isStreaming?: boolean;
	/** Shows the animated streaming cursor at the end of content while `isStreaming` is `true`. Defaults to `true`. */
	readonly showCursor?: boolean;
	/** Built-in visual theme preset matching `AiThoughtBox`. Defaults to `"minimal"`. */
	readonly theme?: SmoothMarkdownThemeName;
	/** Single imported or custom theme object (enables optimal tree-shaking). */
	readonly themePreset?: SmoothMarkdownThemeConfig;
	/** Link target behavior for links (`_blank` automatically adds `rel="noopener noreferrer"`). Defaults to `"_blank"`. */
	readonly linkTarget?: "_blank" | "_self";
	/** Convenience escape hatch for plugging in Shiki, Prism, or custom code block UIs. */
	readonly renderCodeBlock?: (props: SmoothCodeBlockProps) => ReactNode;
	/** Optional custom render overrides for individual Markdown elements. */
	readonly components?: SmoothMarkdownComponents;
	/** Custom labels for the built-in code block copy button. */
	readonly copyLabels?: SmoothCopyLabels;
	/** Extra class name merged onto the root container. */
	readonly className?: string;
	/** Granular Tailwind class overrides per visual slot. */
	readonly classNames?: SmoothMarkdownClassNames;
	/** Optional HTML id for the root container. */
	readonly id?: string;
	/** Accessible label for the rendered Markdown region. */
	readonly ariaLabel?: string;
}

/**
 * Options for the `useSmartAutoScroll` streaming chat hook.
 */
export interface UseSmartAutoScrollOptions {
	/** Dependency value (such as the streaming `content` string or length) that triggers follow-scrolling when at bottom. */
	readonly trigger?: unknown;
	/** Enable or pause automatic scrolling (e.g. pass `isStreaming`). Defaults to `true`. */
	readonly enabled?: boolean;
	/** Distance in pixels from the bottom still considered "at bottom". Defaults to `48`. */
	readonly thresholdPx?: number;
}

/**
 * Return value of `useSmartAutoScroll`.
 */
export interface UseSmartAutoScrollResult<
	T extends HTMLElement = HTMLDivElement,
> {
	/** Attach this ref to your scrollable chat container (`overflow-y-auto`). */
	readonly containerRef: RefObject<T | null>;
	/** `true` when the container is pinned near the bottom; flips `false` immediately if the user scrolls up. */
	readonly isAtBottom: boolean;
	/** Imperatively scrolls to the bottom and re-engages auto-follow mode. */
	readonly scrollToBottom: (behavior?: ScrollBehavior) => void;
}
