import { memo, type ReactNode, useMemo } from "react";
import { DefaultCodeBlock } from "./code-block.js";
import {
	type InlineToken,
	type MarkdownBlock,
	parseInlineMarkdown,
	parseMarkdownBlock,
	splitMarkdownBlocks,
} from "./parser.js";
import { repairStreamingMarkdown, sanitizeMarkdownUrl } from "./repair.js";
import { SMOOTH_MARKDOWN_THEMES } from "./themes.js";
import type {
	SmoothCodeBlockProps,
	SmoothCopyLabels,
	SmoothMarkdownClassNames,
	SmoothMarkdownComponents,
	SmoothMarkdownThemeConfig,
	SmoothStreamMDProps,
} from "./types.js";

const cx = (...parts: Array<string | undefined>): string =>
	parts.filter(Boolean).join(" ");

const alignClass = (align: "left" | "center" | "right" | undefined): string =>
	align === "center"
		? "text-center"
		: align === "right"
			? "text-right"
			: "text-left";

interface SharedRenderOpts {
	readonly theme: SmoothMarkdownThemeConfig;
	readonly classNames: SmoothMarkdownClassNames | undefined;
	readonly linkTarget: "_blank" | "_self";
	readonly showCursor: boolean;
	readonly renderCodeBlock:
		| ((props: SmoothCodeBlockProps) => ReactNode)
		| undefined;
	readonly components: SmoothMarkdownComponents | undefined;
	readonly copyLabels: SmoothCopyLabels | undefined;
}

interface RenderContext extends SharedRenderOpts {
	readonly isStreaming: boolean;
}

function StreamCursor({
	theme,
	classNames,
}: {
	readonly theme: SmoothMarkdownThemeConfig;
	readonly classNames: SmoothMarkdownClassNames | undefined;
}) {
	return (
		<span
			aria-hidden="true"
			className={cx(theme.cursor, classNames?.cursor)}
			data-tailwolf-cursor=""
		/>
	);
}

function renderInlineTokens(
	tokens: readonly InlineToken[],
	ctx: RenderContext,
	keyPrefix: string,
): ReactNode[] {
	return tokens.map((tok, i) => {
		const k = `${keyPrefix}-${i}`;
		switch (tok.type) {
			case "text":
				return tok.value;
			case "break":
				return <br key={k} />;
			case "code":
				return (
					<code
						className={cx(ctx.theme.inlineCode, ctx.classNames?.inlineCode)}
						key={k}
					>
						{tok.value}
					</code>
				);
			case "strong":
				return (
					<strong className={ctx.theme.strong} key={k}>
						{renderInlineTokens(tok.children, ctx, k)}
					</strong>
				);
			case "em":
				return (
					<em className={ctx.theme.em} key={k}>
						{renderInlineTokens(tok.children, ctx, k)}
					</em>
				);
			case "del":
				return (
					<del className={ctx.theme.del} key={k}>
						{renderInlineTokens(tok.children, ctx, k)}
					</del>
				);
			case "link": {
				const safeHref = sanitizeMarkdownUrl(tok.href);
				const children = renderInlineTokens(tok.children, ctx, k);
				if (safeHref === null) {
					return <span key={k}>{children}</span>;
				}
				const linkClass = cx(ctx.theme.link, ctx.classNames?.link);
				const target = /^https?:\/\//.test(safeHref)
					? ctx.linkTarget
					: undefined;
				const rel = target === "_blank" ? "noopener noreferrer" : undefined;

				return ctx.components?.link !== undefined ? (
					<span key={k}>
						{ctx.components.link({
							href: safeHref,
							children,
							className: linkClass,
							...(target !== undefined ? { target } : {}),
							...(rel !== undefined ? { rel } : {}),
						})}
					</span>
				) : (
					<a
						className={linkClass}
						href={safeHref}
						key={k}
						rel={rel}
						target={target}
					>
						{children}
					</a>
				);
			}
		}

		// Remaining union member: "image"
		const safeSrc = sanitizeMarkdownUrl(tok.src);
		if (safeSrc === null) {
			return tok.alt.length > 0 ? <span key={k}>{tok.alt}</span> : null;
		}
		return ctx.components?.image !== undefined ? (
			<span key={k}>
				{ctx.components.image({
					src: safeSrc,
					alt: tok.alt,
					className: ctx.theme.image,
				})}
			</span>
		) : (
			<img
				alt={tok.alt}
				className={ctx.theme.image}
				key={k}
				loading="lazy"
				src={safeSrc}
			/>
		);
	});
}

function renderBlocks(
	blocks: readonly MarkdownBlock[],
	ctx: RenderContext,
	keyPrefix: string,
	trailingCursor: ReactNode,
): ReactNode[] {
	return blocks.map((block, i) => {
		const k = `${keyPrefix}-${i}`;
		const cursor = i === blocks.length - 1 ? trailingCursor : null;

		switch (block.type) {
			case "heading": {
				const Tag = `h${block.level}` as const;
				const headingClass = cx(ctx.theme[Tag], ctx.classNames?.heading);
				const children = (
					<>
						{renderInlineTokens(parseInlineMarkdown(block.text), ctx, k)}
						{cursor}
					</>
				);
				return ctx.components?.heading !== undefined ? (
					<div key={k}>
						{ctx.components.heading({
							level: block.level,
							children,
							className: headingClass,
						})}
					</div>
				) : (
					<Tag className={headingClass} key={k}>
						{children}
					</Tag>
				);
			}
			case "paragraph": {
				const paraClass = cx(ctx.theme.paragraph, ctx.classNames?.paragraph);
				const children = (
					<>
						{renderInlineTokens(parseInlineMarkdown(block.text), ctx, k)}
						{cursor}
					</>
				);
				return ctx.components?.paragraph !== undefined ? (
					<div key={k}>
						{ctx.components.paragraph({ children, className: paraClass })}
					</div>
				) : (
					<p className={paraClass} key={k}>
						{children}
					</p>
				);
			}
			case "code": {
				const codeProps: SmoothCodeBlockProps = {
					code: block.code,
					language: block.language,
					isStreaming: ctx.isStreaming,
					theme: ctx.theme,
					...(ctx.classNames?.codeBlock !== undefined
						? { className: ctx.classNames.codeBlock }
						: {}),
					...(ctx.copyLabels?.copy !== undefined
						? { copyLabel: ctx.copyLabels.copy }
						: {}),
					...(ctx.copyLabels?.copied !== undefined
						? { copiedLabel: ctx.copyLabels.copied }
						: {}),
				};
				const customCode = ctx.renderCodeBlock ?? ctx.components?.codeBlock;
				return (
					<div key={k}>
						{customCode !== undefined ? (
							customCode(codeProps)
						) : (
							<DefaultCodeBlock {...codeProps} />
						)}
						{cursor}
					</div>
				);
			}
			case "hr":
				return <hr className={ctx.theme.hr} key={k} />;
			case "blockquote": {
				const quoteClass = cx(ctx.theme.blockquote, ctx.classNames?.blockquote);
				const children = renderBlocks(block.blocks, ctx, k, cursor);
				return ctx.components?.blockquote !== undefined ? (
					<div key={k}>
						{ctx.components.blockquote({ children, className: quoteClass })}
					</div>
				) : (
					<blockquote className={quoteClass} key={k}>
						{children}
					</blockquote>
				);
			}
			case "list": {
				const listItems = block.items.map((item, j) => {
					const itemKey = `${k}-li-${j}`;
					const isLastItem = j === block.items.length - 1;
					const hasNested =
						item.children !== undefined && item.children.length > 0;
					return (
						<li
							className={
								item.checked !== undefined
									? cx(ctx.theme.li, "list-none -ml-5")
									: ctx.theme.li
							}
							key={itemKey}
						>
							{item.checked !== undefined ? (
								<input
									aria-label={
										item.checked ? "Completed task" : "Incomplete task"
									}
									checked={item.checked}
									className={ctx.theme.taskCheckbox}
									disabled
									readOnly
									type="checkbox"
								/>
							) : null}
							{renderInlineTokens(parseInlineMarkdown(item.text), ctx, itemKey)}
							{isLastItem && !hasNested ? cursor : null}
							{hasNested && item.children !== undefined
								? renderBlocks(
										item.children,
										ctx,
										`${itemKey}-sub`,
										isLastItem ? cursor : null,
									)
								: null}
						</li>
					);
				});

				const listClass = cx(
					block.ordered ? ctx.theme.ol : ctx.theme.ul,
					ctx.classNames?.list,
				);
				return block.ordered ? (
					<ol
						className={listClass}
						key={k}
						start={block.start !== 1 ? block.start : undefined}
					>
						{listItems}
					</ol>
				) : (
					<ul className={listClass} key={k}>
						{listItems}
					</ul>
				);
			}
		}

		// Remaining union member: "table"
		const tableChildren = (
			<>
				<thead className={ctx.theme.thead}>
					<tr>
						{block.headers.map((cell, h) => {
							const hk = `${k}-th-${h}`;
							return (
								<th
									className={cx(ctx.theme.th, alignClass(block.alignments[h]))}
									key={hk}
									scope="col"
								>
									{renderInlineTokens(parseInlineMarkdown(cell), ctx, hk)}
								</th>
							);
						})}
					</tr>
				</thead>
				<tbody>
					{block.rows.map((row, r) => {
						const rk = `${k}-tr-${r}`;
						return (
							<tr className={ctx.theme.tr} key={rk}>
								{row.map((cell, c) => {
									const ck = `${rk}-td-${c}`;
									return (
										<td
											className={cx(
												ctx.theme.td,
												alignClass(block.alignments[c]),
											)}
											key={ck}
										>
											{renderInlineTokens(parseInlineMarkdown(cell), ctx, ck)}
										</td>
									);
								})}
							</tr>
						);
					})}
				</tbody>
			</>
		);
		const tableClass = cx(ctx.theme.table, ctx.classNames?.table);
		return ctx.components?.table !== undefined ? (
			<div key={k}>
				{ctx.components.table({
					children: tableChildren,
					wrapperClassName: ctx.theme.tableWrapper,
					tableClassName: tableClass,
				})}
				{cursor}
			</div>
		) : (
			<div className={ctx.theme.tableWrapper} key={k}>
				<table className={tableClass}>{tableChildren}</table>
				{cursor}
			</div>
		);
	});
}

const MemoizedMarkdownBlock = memo(function MemoizedMarkdownBlock({
	blockId,
	rawBlock,
	isActiveTail,
	isStreaming,
	opts,
}: {
	readonly blockId: string;
	readonly rawBlock: string;
	readonly isActiveTail: boolean;
	readonly isStreaming: boolean;
	readonly opts: SharedRenderOpts;
}) {
	const activeStream = isStreaming && isActiveTail;
	const prepared = activeStream ? repairStreamingMarkdown(rawBlock) : rawBlock;
	const parsed = useMemo(() => parseMarkdownBlock(prepared), [prepared]);

	const ctx: RenderContext = { ...opts, isStreaming: activeStream };
	const cursorNode =
		activeStream && opts.showCursor ? (
			<StreamCursor classNames={opts.classNames} theme={opts.theme} />
		) : null;

	return <>{renderBlocks(parsed, ctx, blockId, cursorNode)}</>;
});

/**
 * Flicker-free, XSS-safe, zero-dependency React + Tailwind streaming Markdown renderer
 * designed to pair directly below `@tailwolf-ui/ai-thought-box`.
 */
export function SmoothStreamMD({
	content,
	isStreaming = false,
	showCursor = true,
	theme = "minimal",
	themePreset,
	linkTarget = "_blank",
	renderCodeBlock,
	components,
	copyLabels,
	className,
	classNames,
	id,
	ariaLabel,
}: SmoothStreamMDProps) {
	const activeTheme = themePreset ?? SMOOTH_MARKDOWN_THEMES[theme];
	const blocks = useMemo(() => splitMarkdownBlocks(content), [content]);
	const opts = useMemo<SharedRenderOpts>(
		() => ({
			theme: activeTheme,
			classNames,
			linkTarget,
			showCursor,
			renderCodeBlock,
			components,
			copyLabels,
		}),
		[
			activeTheme,
			classNames,
			linkTarget,
			showCursor,
			renderCodeBlock,
			components,
			copyLabels,
		],
	);

	return (
		<section
			aria-busy={isStreaming || undefined}
			aria-label={ariaLabel}
			className={cx(activeTheme.root, classNames?.root, className)}
			data-streaming={isStreaming ? "true" : "false"}
			data-theme={activeTheme.name}
			id={id}
		>
			{blocks.map((rawBlock, i) => {
				const blockId = `tw-md-${i}`;
				return (
					<MemoizedMarkdownBlock
						blockId={blockId}
						isActiveTail={i === blocks.length - 1}
						isStreaming={isStreaming}
						key={blockId}
						opts={opts}
						rawBlock={rawBlock}
					/>
				);
			})}
			{blocks.length === 0 && isStreaming && showCursor ? (
				<StreamCursor classNames={classNames} theme={activeTheme} />
			) : null}
		</section>
	);
}
