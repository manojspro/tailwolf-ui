import {
	forwardRef,
	type MouseEvent,
	type ReactNode,
	useCallback,
	useEffect,
	useRef,
	useState,
} from "react";
import { copyToClipboard } from "./clipboard.js";
import {
	CheckIcon,
	CopyIcon,
	ErrorIcon,
	SpinnerIcon,
	UndoIcon,
} from "./icons.js";
import type {
	MorphButtonLabel,
	MorphButtonProps,
	MorphButtonStatus,
} from "./types.js";
import { cn, MORPH_BUTTON_SIZES, MORPH_BUTTON_VARIANTS } from "./variants.js";

function isPromiseLike(value: unknown): value is Promise<unknown> {
	return (
		typeof value === "object" &&
		value !== null &&
		"then" in value &&
		typeof (value as { then?: unknown }).then === "function"
	);
}

function getAnnouncement(status: MorphButtonStatus, isCopy: boolean): string {
	switch (status) {
		case "loading":
			return "Loading...";
		case "success":
			return isCopy ? "Copied" : "Done";
		case "error":
			return "Error";
		case "undo":
			return "Action pending — press again to undo";
		default:
			return "";
	}
}

/**
 * Lightweight (<3.5 KB), zero-dependency pure-CSS animated React + Tailwind
 * state-morphing action button with Auto-Promise, 5s Undo Rescue, and Copy modes.
 */
export const MorphButton = forwardRef<HTMLButtonElement, MorphButtonProps>(
	function MorphButton(
		{
			status: controlledStatus,
			onStatusChange,
			variant = "solid",
			variantPreset,
			size = "md",
			type = "button",
			disabled = false,
			onClick,
			resetDelayMs = 2000,
			undoDurationMs,
			onCommit,
			onUndo,
			commitOnUnmount = false,
			copyText,
			onCopy,
			onError,
			labels,
			icons,
			className,
			classNames,
			children,
			...rest
		},
		ref,
	) {
		const isControlled = controlledStatus !== undefined;
		const [internalStatus, setInternalStatus] =
			useState<MorphButtonStatus>("idle");
		const status: MorphButtonStatus = isControlled
			? controlledStatus
			: internalStatus;

		const [remainingSeconds, setRemainingSeconds] = useState<number>(() =>
			undoDurationMs ? Math.max(1, Math.ceil(undoDurationMs / 1000)) : 0,
		);
		const [barDraining, setBarDraining] = useState(false);

		const mountedRef = useRef(true);
		const runIdRef = useRef(0);
		const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
		const undoCommitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
			null,
		);
		const undoTickRef = useRef<ReturnType<typeof setInterval> | null>(null);
		const rafRef = useRef<number | null>(null);
		const undoActiveRef = useRef(false);
		const commitOnUnmountRef = useRef(commitOnUnmount);
		const onCommitRef = useRef(onCommit);

		commitOnUnmountRef.current = commitOnUnmount;
		onCommitRef.current = onCommit;

		const clearTimers = useCallback(() => {
			if (resetTimerRef.current !== null) {
				clearTimeout(resetTimerRef.current);
				resetTimerRef.current = null;
			}
			if (undoCommitTimerRef.current !== null) {
				clearTimeout(undoCommitTimerRef.current);
				undoCommitTimerRef.current = null;
			}
			if (undoTickRef.current !== null) {
				clearInterval(undoTickRef.current);
				undoTickRef.current = null;
			}
			if (
				rafRef.current !== null &&
				typeof cancelAnimationFrame === "function"
			) {
				cancelAnimationFrame(rafRef.current);
				rafRef.current = null;
			}
		}, []);

		const updateStatus = useCallback(
			(next: MorphButtonStatus) => {
				if (!mountedRef.current) return;
				if (!isControlled) {
					setInternalStatus(next);
				}
				onStatusChange?.(next);
			},
			[isControlled, onStatusChange],
		);

		const scheduleReset = useCallback(() => {
			if (resetTimerRef.current !== null) {
				clearTimeout(resetTimerRef.current);
			}
			resetTimerRef.current = setTimeout(() => {
				resetTimerRef.current = null;
				updateStatus("idle");
			}, resetDelayMs);
		}, [resetDelayMs, updateStatus]);

		const runAsync = useCallback(
			(task: Promise<unknown>) => {
				const runId = ++runIdRef.current;
				updateStatus("loading");
				task.then(
					() => {
						if (!mountedRef.current || runIdRef.current !== runId) return;
						updateStatus("success");
						scheduleReset();
					},
					(err: unknown) => {
						if (!mountedRef.current || runIdRef.current !== runId) return;
						onError?.(err);
						updateStatus("error");
						scheduleReset();
					},
				);
			},
			[onError, scheduleReset, updateStatus],
		);

		useEffect(() => {
			mountedRef.current = true;
			return () => {
				mountedRef.current = false;
				clearTimers();
				if (undoActiveRef.current && commitOnUnmountRef.current) {
					undoActiveRef.current = false;
					onCommitRef.current?.();
				}
			};
		}, [clearTimers]);

		const startUndoCountdown = useCallback(() => {
			const duration = undoDurationMs ?? 0;
			clearTimers();
			undoActiveRef.current = true;
			setBarDraining(false);
			setRemainingSeconds(Math.max(1, Math.ceil(duration / 1000)));
			updateStatus("undo");

			const endsAt = Date.now() + duration;

			if (typeof requestAnimationFrame === "function") {
				rafRef.current = requestAnimationFrame(() => {
					if (mountedRef.current) setBarDraining(true);
				});
			} else {
				setBarDraining(true);
			}

			undoTickRef.current = setInterval(() => {
				if (!mountedRef.current) return;
				const left = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
				setRemainingSeconds(left);
			}, 200);

			undoCommitTimerRef.current = setTimeout(() => {
				clearTimers();
				undoActiveRef.current = false;
				setBarDraining(false);
				try {
					const result = onCommitRef.current?.();
					if (isPromiseLike(result)) {
						runAsync(result);
					} else {
						updateStatus("success");
						scheduleReset();
					}
				} catch (err: unknown) {
					onError?.(err);
					updateStatus("error");
					scheduleReset();
				}
			}, duration);
		}, [
			clearTimers,
			onError,
			runAsync,
			scheduleReset,
			undoDurationMs,
			updateStatus,
		]);

		const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
			if (disabled || status === "loading") {
				event.preventDefault();
				return;
			}

			if (status === "undo") {
				clearTimers();
				undoActiveRef.current = false;
				setBarDraining(false);
				updateStatus("idle");
				onUndo?.();
				return;
			}

			if (undoDurationMs && undoDurationMs > 0) {
				startUndoCountdown();
				return;
			}

			if (copyText !== undefined) {
				const text = typeof copyText === "function" ? copyText() : copyText;
				const runId = ++runIdRef.current;
				copyToClipboard(text).then(
					() => {
						if (!mountedRef.current || runIdRef.current !== runId) return;
						onCopy?.(text);
						updateStatus("success");
						scheduleReset();
					},
					(err: unknown) => {
						if (!mountedRef.current || runIdRef.current !== runId) return;
						onError?.(err);
						updateStatus("error");
						scheduleReset();
					},
				);
				return;
			}

			if (!onClick) return;
			try {
				const result = onClick(event);
				if (isPromiseLike(result)) {
					runAsync(result);
				}
			} catch (err: unknown) {
				onError?.(err);
				updateStatus("error");
				scheduleReset();
			}
		};

		const preset = variantPreset ?? MORPH_BUTTON_VARIANTS[variant];
		const stateTone =
			status === "success"
				? preset.success
				: status === "error"
					? preset.error
					: status === "undo"
						? preset.undo
						: preset.base;

		const isCopyMode = copyText !== undefined;
		const resolveLabel = (
			label: MorphButtonLabel | undefined,
			fallback: ReactNode,
		): ReactNode => {
			if (typeof label === "function") return label({ remainingSeconds });
			return label !== undefined ? label : fallback;
		};

		const defaultLabel: ReactNode =
			status === "loading"
				? "Working..."
				: status === "success"
					? isCopyMode
						? "Copied!"
						: "Done"
					: status === "error"
						? "Failed"
						: status === "undo"
							? `Undo (${remainingSeconds}s)`
							: children;

		const renderedLabel = resolveLabel(labels?.[status], defaultLabel);

		const renderedIcon: ReactNode =
			status === "loading"
				? (icons?.loading ?? <SpinnerIcon />)
				: status === "success"
					? (icons?.success ?? <CheckIcon />)
					: status === "error"
						? (icons?.error ?? <ErrorIcon />)
						: status === "undo"
							? (icons?.undo ?? <UndoIcon />)
							: isCopyMode
								? (icons?.copy ?? <CopyIcon />)
								: icons?.idle;

		const announcement = getAnnouncement(status, isCopyMode);

		return (
			<button
				{...rest}
				aria-busy={status === "loading"}
				className={cn(
					"relative inline-flex select-none items-center justify-center overflow-hidden border font-medium whitespace-nowrap transition-all duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none motion-reduce:transform-none",
					MORPH_BUTTON_SIZES[size],
					stateTone,
					status === "error" && "motion-safe:scale-[0.98]",
					classNames?.root,
					className,
				)}
				data-status={status}
				data-variant={preset.name}
				disabled={disabled}
				onClick={handleClick}
				ref={ref}
				type={type}
			>
				{renderedIcon !== undefined && renderedIcon !== null && (
					<span
						className={cn(
							"inline-flex shrink-0 items-center justify-center transition-transform duration-200 motion-reduce:transition-none",
							classNames?.icon,
						)}
					>
						{renderedIcon}
					</span>
				)}
				<span
					className={cn(
						"inline-flex items-center",
						status === "undo" && "tabular-nums",
						classNames?.label,
					)}
				>
					{renderedLabel}
				</span>
				{status === "undo" && undoDurationMs && undoDurationMs > 0 && (
					<span
						aria-hidden="true"
						className={cn(
							"pointer-events-none absolute inset-x-0 bottom-0 h-1 origin-left transition-transform ease-linear motion-reduce:transition-none",
							preset.progressBar,
							classNames?.progressBar,
						)}
						style={{
							transform: barDraining ? "scaleX(0)" : "scaleX(1)",
							transitionDuration: barDraining ? `${undoDurationMs}ms` : "0ms",
						}}
					/>
				)}
				<span aria-atomic="true" aria-live="polite" className="sr-only">
					{announcement}
				</span>
			</button>
		);
	},
);
