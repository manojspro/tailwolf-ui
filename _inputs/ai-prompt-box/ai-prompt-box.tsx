import {
	type ChangeEvent,
	type ClipboardEvent,
	type DragEvent,
	type FormEvent,
	forwardRef,
	type KeyboardEvent,
	useCallback,
	useEffect,
	useId,
	useImperativeHandle,
	useMemo,
	useRef,
	useState,
} from "react";
import {
	CloseIcon,
	FileIcon,
	PaperclipIcon,
	SendIcon,
	StopIcon,
} from "./icons.js";
import { SlashCommandMenu } from "./slash-menu.js";
import { AI_PROMPT_THEMES } from "./themes.js";
import type { AiPromptBoxProps, AiPromptCommand } from "./types.js";
import { formatFileSize, useAttachments } from "./use-attachments.js";

const cx = (...parts: Array<string | undefined | false>): string =>
	parts.filter(Boolean).join(" ");

const SLASH_TRIGGER_RE = /(?:^|\s)\/([^\s/]*)$/;

function readDraftSafe(key: string): string | null {
	try {
		return typeof window !== "undefined"
			? window.localStorage.getItem(key)
			: null;
	} catch {
		return null;
	}
}

function writeDraftSafe(key: string, val: string): void {
	try {
		if (typeof window !== "undefined") {
			if (val.length === 0) {
				window.localStorage.removeItem(key);
			} else {
				window.localStorage.setItem(key, val);
			}
		}
	} catch {
		// Ignore storage quota or private-mode restrictions
	}
}

/**
 * Zero-dependency, accessible, iOS-safe React + Tailwind AI chat prompt composer
 * designed to pair directly with `@tailwolf-ui/ai-thought-box` and
 * `@tailwolf-ui/smooth-stream-md`.
 */
export const AiPromptBox = forwardRef<HTMLTextAreaElement, AiPromptBoxProps>(
	function AiPromptBox(
		{
			value,
			defaultValue = "",
			onValueChange,
			onSubmit,
			onStop,
			status = "idle",
			placeholder = "Ask anything...",
			ariaLabel = "Prompt input",
			theme = "minimal",
			themePreset,
			submitOnEnter = true,
			maxRows = 8,
			maxHeightPx = 200,
			maxLength,
			showCounter = false,
			enableAttachments = true,
			accept,
			maxFiles,
			maxFileSizeBytes,
			onAttachmentError,
			commands,
			onCommandSelect,
			persistKey,
			leadingActions,
			footerHint,
			errorMessage,
			className,
			classNames,
			id,
			autoFocus = false,
		},
		forwardedRef,
	) {
		const isControlled = value !== undefined;
		const [internalValue, setInternalValue] = useState(defaultValue);
		const currentValue = isControlled ? value : internalValue;

		const [isDragging, setIsDragging] = useState(false);
		const [slashDismissed, setSlashDismissed] = useState(false);
		const [activeCmdIdx, setActiveCmdIdx] = useState(0);

		const textareaRef = useRef<HTMLTextAreaElement | null>(null);
		const fileInputRef = useRef<HTMLInputElement | null>(null);
		const draftHydratedRef = useRef(false);

		const reactId = useId();
		const textareaId = id ?? `tw-prompt-${reactId}`;
		const slashMenuId = `tw-slash-${reactId}`;
		const errorId = `tw-err-${reactId}`;

		useImperativeHandle(
			forwardedRef,
			() => textareaRef.current as HTMLTextAreaElement,
			[],
		);

		const activeTheme = themePreset ?? AI_PROMPT_THEMES[theme];
		const isDisabled = status === "disabled";
		const isStreaming = status === "streaming";
		const isSubmitting = status === "submitting";

		const {
			attachments,
			attachmentError,
			addFiles,
			removeAttachment,
			clearAttachments,
		} = useAttachments({
			accept,
			maxFiles,
			maxFileSizeBytes,
			onError: onAttachmentError,
		});

		const setValue = useCallback(
			(next: string) => {
				if (!isControlled) {
					setInternalValue(next);
				}
				onValueChange?.(next);
				setSlashDismissed(false);
			},
			[isControlled, onValueChange],
		);

		// SSR-safe localStorage draft restore (runs on client mount only)
		useEffect(() => {
			if (persistKey === undefined || draftHydratedRef.current) {
				return;
			}
			draftHydratedRef.current = true;
			const saved = readDraftSafe(persistKey);
			if (saved !== null && saved.length > 0 && currentValue.length === 0) {
				setValue(saved);
			}
		}, [persistKey, currentValue.length, setValue]);

		// Persist draft changes safely
		useEffect(() => {
			if (persistKey === undefined || !draftHydratedRef.current) {
				return;
			}
			writeDraftSafe(persistKey, currentValue);
		}, [persistKey, currentValue]);

		// Optional opt-in focus on mount without raw HTML autoFocus attribute
		useEffect(() => {
			if (autoFocus) {
				textareaRef.current?.focus();
			}
		}, [autoFocus]);

		// Auto-grow textarea height smoothly up to maxRows / maxHeightPx
		useEffect(() => {
			void currentValue;
			const el = textareaRef.current;
			if (el === null) {
				return;
			}
			el.style.height = "auto";
			const rowCap = maxRows * 24 + 18;
			const ceiling = Math.min(maxHeightPx, rowCap);
			const nextHeight = Math.min(el.scrollHeight, ceiling);
			el.style.height = `${nextHeight}px`;
			el.style.overflowY = el.scrollHeight > ceiling ? "auto" : "hidden";
		}, [currentValue, maxRows, maxHeightPx]);
		// Compute active /slash query and filtered command list
		const slashMatch = useMemo(() => {
			if (slashDismissed || commands === undefined || commands.length === 0) {
				return null;
			}
			const match = SLASH_TRIGGER_RE.exec(currentValue);
			if (match === null) {
				return null;
			}
			const query = (match[1] ?? "").toLowerCase();
			const filtered = commands.filter(
				(c) =>
					c.name.toLowerCase().includes(query) ||
					(c.description?.toLowerCase().includes(query) ?? false),
			);
			return filtered.length > 0 ? { matchText: match[0], filtered } : null;
		}, [slashDismissed, commands, currentValue]);

		const filteredCommands = slashMatch?.filtered ?? [];
		const isSlashOpen = filteredCommands.length > 0;
		const safeCmdIdx = isSlashOpen
			? Math.min(activeCmdIdx, filteredCommands.length - 1)
			: 0;

		const selectCommand = useCallback(
			(cmd: AiPromptCommand) => {
				if (slashMatch !== null) {
					const prefixLen = currentValue.length - slashMatch.matchText.length;
					const leadingSpace = slashMatch.matchText.startsWith(" ") ? " " : "";
					const replacement = cmd.insertText ?? `/${cmd.name} `;
					const next = `${currentValue.slice(0, prefixLen)}${leadingSpace}${replacement}`;
					setValue(next);
				}
				onCommandSelect?.(cmd);
				setSlashDismissed(true);
				setActiveCmdIdx(0);
				textareaRef.current?.focus();
			},
			[slashMatch, currentValue, setValue, onCommandSelect],
		);

		const canSubmit =
			!isDisabled &&
			!isSubmitting &&
			!isStreaming &&
			(currentValue.trim().length > 0 || attachments.length > 0);

		const handleSubmit = useCallback(() => {
			if (!canSubmit) {
				return;
			}
			const payload = {
				text: currentValue.trim(),
				attachments: [...attachments],
			};
			onSubmit?.(payload);
			if (!isControlled) {
				setInternalValue("");
			}
			if (persistKey !== undefined) {
				writeDraftSafe(persistKey, "");
			}
			clearAttachments();
			setSlashDismissed(false);
		}, [
			canSubmit,
			currentValue,
			attachments,
			onSubmit,
			isControlled,
			persistKey,
			clearAttachments,
		]);

		const handleFormSubmit = (e: FormEvent<HTMLFormElement>) => {
			e.preventDefault();
			handleSubmit();
		};

		const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
			// IME composition guard (Hindi, Japanese, Chinese, Korean)
			if (e.nativeEvent.isComposing || e.nativeEvent.keyCode === 229) {
				return;
			}

			if (isSlashOpen) {
				if (e.key === "ArrowDown") {
					e.preventDefault();
					setActiveCmdIdx((prev) => (prev + 1) % filteredCommands.length);
					return;
				}
				if (e.key === "ArrowUp") {
					e.preventDefault();
					setActiveCmdIdx(
						(prev) =>
							(prev - 1 + filteredCommands.length) % filteredCommands.length,
					);
					return;
				}
				if (e.key === "Enter" || e.key === "Tab") {
					const chosen = filteredCommands[safeCmdIdx];
					if (chosen !== undefined) {
						e.preventDefault();
						selectCommand(chosen);
						return;
					}
				}
				if (e.key === "Escape") {
					e.preventDefault();
					setSlashDismissed(true);
					return;
				}
			}

			if (e.key === "Escape") {
				textareaRef.current?.blur();
				return;
			}

			if (e.key === "Enter" && !e.shiftKey && submitOnEnter) {
				e.preventDefault();
				handleSubmit();
			}
		};

		const handlePaste = (e: ClipboardEvent<HTMLTextAreaElement>) => {
			if (!enableAttachments || isDisabled) {
				return;
			}
			const files = Array.from(e.clipboardData.files);
			if (files.length > 0) {
				e.preventDefault();
				addFiles(files);
			}
		};

		const handleDragOver = (e: DragEvent<HTMLFormElement>) => {
			if (!enableAttachments || isDisabled) {
				return;
			}
			e.preventDefault();
			setIsDragging(true);
		};

		const handleDragLeave = (e: DragEvent<HTMLFormElement>) => {
			if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
				setIsDragging(false);
			}
		};

		const handleDrop = (e: DragEvent<HTMLFormElement>) => {
			if (!enableAttachments || isDisabled) {
				return;
			}
			e.preventDefault();
			setIsDragging(false);
			const files = Array.from(e.dataTransfer.files);
			if (files.length > 0) {
				addFiles(files);
			}
		};

		const handleFilePick = (e: ChangeEvent<HTMLInputElement>) => {
			if (e.target.files !== null && e.target.files.length > 0) {
				addFiles(Array.from(e.target.files));
			}
			e.target.value = "";
		};

		const visibleError = errorMessage ?? attachmentError;
		const hasError = status === "error" || visibleError !== null;
		const activeOptionId =
			isSlashOpen && filteredCommands[safeCmdIdx] !== undefined
				? `${slashMenuId}-opt-${filteredCommands[safeCmdIdx].id}`
				: undefined;

		return (
			<section
				aria-label={ariaLabel}
				className={cx(activeTheme.root, classNames?.root, className)}
				data-status={status}
				data-theme={activeTheme.name}
			>
				{isSlashOpen ? (
					<SlashCommandMenu
						activeIndex={safeCmdIdx}
						className={classNames?.slashMenu}
						commands={filteredCommands}
						id={slashMenuId}
						onHover={setActiveCmdIdx}
						onSelect={selectCommand}
						theme={activeTheme}
					/>
				) : null}

				<form
					className={cx(
						activeTheme.form,
						isDragging && activeTheme.formDragging,
						hasError && activeTheme.formError,
						classNames?.form,
					)}
					data-dragging={isDragging ? "true" : "false"}
					onDragLeave={handleDragLeave}
					onDragOver={handleDragOver}
					onDrop={handleDrop}
					onSubmit={handleFormSubmit}
				>
					{attachments.length > 0 ? (
						<div className={cx(activeTheme.chipList, classNames?.chipList)}>
							{attachments.map((att) => (
								<div className={activeTheme.chip} key={att.id}>
									{att.previewUrl !== undefined ? (
										<img
											alt={att.name}
											className="h-5 w-5 shrink-0 rounded object-cover"
											src={att.previewUrl}
										/>
									) : (
										<FileIcon />
									)}
									<span className="truncate font-medium">{att.name}</span>
									<span className="shrink-0 opacity-60">
										{formatFileSize(att.size)}
									</span>
									<button
										aria-label={`Remove ${att.name}`}
										className={activeTheme.chipRemove}
										onClick={() => removeAttachment(att.id)}
										type="button"
									>
										<CloseIcon />
									</button>
								</div>
							))}
						</div>
					) : null}

					<textarea
						aria-activedescendant={activeOptionId}
						aria-controls={isSlashOpen ? slashMenuId : undefined}
						aria-describedby={visibleError !== null ? errorId : undefined}
						aria-invalid={hasError || undefined}
						aria-label={ariaLabel}
						className={cx(activeTheme.textarea, classNames?.textarea)}
						disabled={isDisabled}
						id={textareaId}
						maxLength={maxLength}
						onChange={(e) => {
							setValue(e.target.value);
							setActiveCmdIdx(0);
						}}
						onKeyDown={handleKeyDown}
						onPaste={handlePaste}
						placeholder={placeholder}
						ref={textareaRef}
						rows={1}
						value={currentValue}
					/>

					<div className={cx(activeTheme.toolbar, classNames?.toolbar)}>
						<div className="flex items-center gap-1.5">
							{enableAttachments ? (
								<>
									<input
										accept={accept}
										className="sr-only"
										disabled={isDisabled}
										multiple
										onChange={handleFilePick}
										ref={fileInputRef}
										tabIndex={-1}
										type="file"
									/>
									<button
										aria-label="Attach files"
										className={activeTheme.iconButton}
										disabled={isDisabled}
										onClick={() => fileInputRef.current?.click()}
										type="button"
									>
										<PaperclipIcon />
									</button>
								</>
							) : null}
							{leadingActions}
						</div>

						<div className="flex items-center gap-2">
							{showCounter ? (
								<span aria-live="polite" className={activeTheme.counter}>
									{maxLength !== undefined
										? `${currentValue.length} / ${maxLength}`
										: `${currentValue.length} chars · ~${Math.ceil(currentValue.length / 4)} tok`}
								</span>
							) : null}

							{isStreaming ? (
								<button
									aria-label="Stop generating"
									className={cx(activeTheme.stopButton, classNames?.stopButton)}
									onClick={onStop}
									type="button"
								>
									<StopIcon />
								</button>
							) : (
								<button
									aria-label="Send prompt"
									className={cx(activeTheme.sendButton, classNames?.sendButton)}
									disabled={!canSubmit}
									type="submit"
								>
									<SendIcon />
								</button>
							)}
						</div>
					</div>
				</form>

				{visibleError !== null ? (
					<p className={activeTheme.errorText} id={errorId} role="alert">
						{visibleError}
					</p>
				) : null}

				{footerHint !== undefined ? (
					<div className={cx(activeTheme.footerHint, classNames?.footerHint)}>
						{footerHint}
					</div>
				) : null}
			</section>
		);
	},
);
