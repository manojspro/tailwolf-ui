import {
	type ReactElement,
	type ReactNode,
	useEffect,
	useId,
	useRef,
	useState,
} from "react";
import { ChevronIcon, StatusIcon, StepStatusIcon } from "./icons.js";
import { AI_THOUGHT_THEMES, cn } from "./themes.js";
import type {
	AiThoughtBoxProps,
	AiThoughtStatus,
	AiThoughtTitleContext,
} from "./types.js";
import { formatDuration, useThoughtTimer } from "./use-thought-timer.js";

function buildDefaultTitle(
	context: AiThoughtTitleContext,
	showTimer: boolean,
): string {
	switch (context.status) {
		case "thinking":
			return "Thinking...";
		case "done":
			return showTimer && context.elapsedMs > 0
				? `Thought for ${context.formattedDuration}`
				: "Thought process";
		case "error":
			return "Reasoning interrupted";
		case "idle":
			return "Ready to reason";
	}
}

/**
 * Zero-bloat, accessible React + Tailwind collapsible container for AI reasoning
 * traces and agent tool-call steps.
 *
 * Ships with 6 trademark-safe AI-inspired themes (`minimal`, `deepseek`, `chatgpt`,
 * `claude`, `gemini`, `perplexity`), pure CSS Grid height transitions, a hydration-safe
 * live stopwatch, and automatic `prefers-reduced-motion` support.
 */
export function AiThoughtBox({
	status = "done",
	theme = "minimal",
	themePreset,
	title,
	durationMs,
	autoTimer = true,
	showTimer = true,
	timerIntervalMs = 100,
	clock,
	steps,
	children,
	defaultOpen = false,
	open,
	onOpenChange,
	autoOpenOnThinking = false,
	autoCollapseOnDone = false,
	autoCollapseDelayMs = 0,
	unmountOnCollapse = false,
	ariaLabel,
	className,
	classNames,
	id,
}: AiThoughtBoxProps): ReactElement {
	const generatedId = useId();
	const baseId = id ?? generatedId;
	const triggerId = `${baseId}-trigger`;
	const panelId = `${baseId}-panel`;

	const isControlled = open !== undefined;
	const [internalOpen, setInternalOpen] = useState(defaultOpen);
	const isOpen = isControlled ? open : internalOpen;

	const onOpenChangeRef = useRef(onOpenChange);
	onOpenChangeRef.current = onOpenChange;

	const prevStatusRef = useRef<AiThoughtStatus | null>(null);

	useEffect(() => {
		const prevStatus = prevStatusRef.current;
		prevStatusRef.current = status;

		if (
			status === "thinking" &&
			prevStatus !== "thinking" &&
			autoOpenOnThinking
		) {
			if (!isControlled) {
				setInternalOpen(true);
			}
			onOpenChangeRef.current?.(true);
			return;
		}

		if (prevStatus === "thinking" && status === "done" && autoCollapseOnDone) {
			const collapse = (): void => {
				if (!isControlled) {
					setInternalOpen(false);
				}
				onOpenChangeRef.current?.(false);
			};

			if (autoCollapseDelayMs > 0) {
				const timeoutId = setTimeout(collapse, autoCollapseDelayMs);
				return () => {
					clearTimeout(timeoutId);
				};
			}
			collapse();
		}
		return undefined;
	}, [
		status,
		autoOpenOnThinking,
		autoCollapseOnDone,
		autoCollapseDelayMs,
		isControlled,
	]);

	const elapsedMs = useThoughtTimer({
		status,
		durationMs,
		autoTimer,
		intervalMs: timerIntervalMs,
		clock,
	});
	const formattedDuration = formatDuration(elapsedMs);

	const activeTheme = themePreset ?? AI_THOUGHT_THEMES[theme];
	const stepCount = steps?.length ?? 0;
	const hasSteps = stepCount > 0;
	const hasBody =
		children !== undefined && children !== null && children !== false;
	const hasCollapsibleContent = hasSteps || hasBody;

	const titleContext: AiThoughtTitleContext = {
		status,
		elapsedMs,
		formattedDuration,
		isOpen,
		stepCount,
	};

	const resolvedTitle: ReactNode =
		typeof title === "function"
			? title(titleContext)
			: (title ?? buildDefaultTitle(titleContext, showTimer));

	const shouldShowInlineTimer =
		showTimer &&
		(status === "thinking" ||
			(elapsedMs > 0 && (title !== undefined || status !== "done")));

	const handleToggle = (): void => {
		if (!hasCollapsibleContent) {
			return;
		}
		const nextOpen = !isOpen;
		if (!isControlled) {
			setInternalOpen(nextOpen);
		}
		onOpenChangeRef.current?.(nextOpen);
	};

	return (
		<div
			data-tailwolf-thought-box=""
			data-theme={activeTheme.id}
			data-status={status}
			data-open={isOpen ? "true" : "false"}
			className={cn(activeTheme.root, classNames?.root, className)}
		>
			{activeTheme.shimmerBar && status === "thinking" ? (
				<div aria-hidden="true" className={activeTheme.shimmerBar} />
			) : null}

			<button
				id={triggerId}
				type="button"
				disabled={!hasCollapsibleContent}
				aria-expanded={hasCollapsibleContent ? isOpen : undefined}
				aria-controls={hasCollapsibleContent ? panelId : undefined}
				onClick={handleToggle}
				className={cn(
					activeTheme.trigger,
					!hasCollapsibleContent && "cursor-default",
					classNames?.trigger,
				)}
			>
				<span className="flex min-w-0 items-center gap-2">
					<StatusIcon
						status={status}
						theme={activeTheme.id}
						className={activeTheme.icon}
					/>
					<span className={cn("truncate", activeTheme.title)}>
						{resolvedTitle}
					</span>
					{activeTheme.id === "perplexity" && hasSteps ? (
						<span className={activeTheme.stepBadge}>
							{`${stepCount} ${stepCount === 1 ? "step" : "steps"}`}
						</span>
					) : null}
				</span>

				<span className="flex shrink-0 items-center gap-2">
					{shouldShowInlineTimer ? (
						<span
							data-slot="timer"
							className={cn(activeTheme.timer, classNames?.timer)}
						>
							{formattedDuration}
						</span>
					) : null}
					{hasCollapsibleContent ? (
						<ChevronIcon isOpen={isOpen} className={activeTheme.chevron} />
					) : null}
				</span>
			</button>

			{hasCollapsibleContent ? (
				<section
					id={panelId}
					aria-label={ariaLabel}
					aria-labelledby={ariaLabel ? undefined : triggerId}
					aria-hidden={!isOpen}
					className={cn(
						"grid transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none [contain:layout_style]",
						isOpen
							? "grid-rows-[1fr] opacity-100 visible"
							: "grid-rows-[0fr] opacity-0 invisible",
					)}
				>
					<div className="overflow-hidden">
						{!unmountOnCollapse || isOpen ? (
							<div className={cn(activeTheme.content, classNames?.content)}>
								{hasBody ? (
									<div className={cn(activeTheme.body, classNames?.body)}>
										{children}
									</div>
								) : null}

								{hasSteps && steps ? (
									<ol
										className={cn(activeTheme.stepList, classNames?.stepList)}
									>
										{steps.map((step) => {
											const stepStatus = step.status ?? "done";
											return (
												<li
													key={step.id}
													data-step-status={stepStatus}
													className={cn(activeTheme.step, classNames?.step)}
												>
													<StepStatusIcon status={stepStatus} />
													<div className="min-w-0 flex-1">
														<div className="flex flex-wrap items-center gap-2">
															<span className="font-medium">{step.label}</span>
															{step.badge ? (
																<span className={activeTheme.stepBadge}>
																	{step.badge}
																</span>
															) : null}
														</div>
														{step.detail ? (
															<p className="mt-0.5 text-[11px] opacity-80">
																{step.detail}
															</p>
														) : null}
													</div>
												</li>
											);
										})}
									</ol>
								) : null}
							</div>
						) : null}
					</div>
				</section>
			) : null}
		</div>
	);
}
