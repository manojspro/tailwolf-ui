import type { ReactNode } from "react";

/**
 * Built-in AI-inspired theme names matching `@tailwolf-ui/ai-thought-box`
 * and `@tailwolf-ui/smooth-stream-md`.
 */
export type AiPromptThemeName =
  | "minimal"
  | "deepseek"
  | "chatgpt"
  | "claude"
  | "gemini"
  | "perplexity";

/**
 * Operational state of the prompt composer and its primary Send/Stop button.
 */
export type AiPromptStatus =
  | "idle"
  | "streaming"
  | "submitting"
  | "disabled"
  | "error";

/**
 * A validated file attached via clipboard paste, drag-and-drop, or the file picker.
 */
export interface AiPromptAttachment {
  readonly id: string;
  readonly file: File;
  readonly name: string;
  readonly size: number;
  readonly type: string;
  readonly previewUrl?: string;
}

/**
 * Structured validation error emitted when a file exceeds limits or is rejected.
 */
export interface AiPromptAttachmentError {
  readonly code: "max-files" | "max-size" | "invalid-type";
  readonly message: string;
  readonly fileName?: string;
}

/**
 * A `/slash` command item rendered in the keyboard-navigable command popover.
 */
export interface AiPromptCommand {
  readonly id: string;
  readonly name: string;
  readonly description?: string;
  readonly badge?: string;
  readonly insertText?: string;
}

/**
 * Payload passed to `onSubmit` when the user sends a prompt.
 */
export interface AiPromptSubmitPayload {
  readonly text: string;
  readonly attachments: readonly AiPromptAttachment[];
}

/**
 * Static Tailwind CSS utility classes for every visual slot of `<AiPromptBox />`.
 */
export interface AiPromptThemeConfig {
  readonly name: string;
  readonly root: string;
  readonly form: string;
  readonly formDragging: string;
  readonly formError: string;
  readonly textarea: string;
  readonly toolbar: string;
  readonly iconButton: string;
  readonly sendButton: string;
  readonly stopButton: string;
  readonly chipList: string;
  readonly chip: string;
  readonly chipRemove: string;
  readonly slashMenu: string;
  readonly slashItem: string;
  readonly slashItemActive: string;
  readonly slashBadge: string;
  readonly counter: string;
  readonly errorText: string;
  readonly footerHint: string;
}

/**
 * Optional slot-level Tailwind class overrides merged onto the active theme.
 */
export interface AiPromptClassNames {
  readonly root?: string;
  readonly form?: string;
  readonly textarea?: string;
  readonly toolbar?: string;
  readonly sendButton?: string;
  readonly stopButton?: string;
  readonly slashMenu?: string;
  readonly chipList?: string;
  readonly footerHint?: string;
}

/**
 * Public props for `<AiPromptBox />`.
 */
export interface AiPromptBoxProps {
  /** Controlled input value. */
  readonly value?: string;
  /** Initial value for uncontrolled mode. Defaults to `""`. */
  readonly defaultValue?: string;
  /** Called whenever the input text changes. */
  readonly onValueChange?: (value: string) => void;
  /** Called when the user submits a non-empty prompt or attachment set. */
  readonly onSubmit?: (payload: AiPromptSubmitPayload) => void;
  /** Called when the user clicks the Stop button while `status === "streaming"`. */
  readonly onStop?: () => void;
  /** Current composer state. Defaults to `"idle"`. */
  readonly status?: AiPromptStatus;
  /** Placeholder text inside the textarea. Defaults to `"Ask anything..."`. */
  readonly placeholder?: string;
  /** Accessible label for the textarea. Defaults to `"Prompt input"`. */
  readonly ariaLabel?: string;
  /** Built-in visual theme preset matching Members #1 and #2. Defaults to `"minimal"`. */
  readonly theme?: AiPromptThemeName;
  /** Single imported or custom theme object (enables optimal tree-shaking). */
  readonly themePreset?: AiPromptThemeConfig;
  /** Submit on Enter (Shift+Enter inserts newline). Defaults to `true`. */
  readonly submitOnEnter?: boolean;
  /** Maximum visual rows before scrolling. Defaults to `8`. */
  readonly maxRows?: number;
  /** Hard pixel ceiling for auto-grow height. Defaults to `200`. */
  readonly maxHeightPx?: number;
  /** Optional maximum character length enforced on the textarea. */
  readonly maxLength?: number;
  /** Shows a subtle live character/approx-token counter in the toolbar. Defaults to `false`. */
  readonly showCounter?: boolean;
  /** Enables clipboard paste, drag-and-drop, and file picker attachments. Defaults to `true`. */
  readonly enableAttachments?: boolean;
  /** Accepted file MIME types or extensions (e.g. `"image/*,.pdf"`). */
  readonly accept?: string;
  /** Maximum number of simultaneous attachments. Defaults to `5`. */
  readonly maxFiles?: number;
  /** Maximum file size in bytes. Defaults to `10 * 1024 * 1024` (10 MB). */
  readonly maxFileSizeBytes?: number;
  /** Called when an attachment fails validation. */
  readonly onAttachmentError?: (error: AiPromptAttachmentError) => void;
  /** Optional `/slash` commands for the keyboard-navigable command menu. */
  readonly commands?: readonly AiPromptCommand[];
  /** Called when a user selects a `/slash` command. */
  readonly onCommandSelect?: (command: AiPromptCommand) => void;
  /** Optional `localStorage` key for SSR-safe draft autosave (cleared on submit). */
  readonly persistKey?: string;
  /** Custom toolbar controls placed on the left (e.g. model picker, web-search toggle). */
  readonly leadingActions?: ReactNode;
  /** Optional hint rendered below the composer (e.g. `"Enter to send · Shift+Enter for new line"`). */
  readonly footerHint?: ReactNode;
  /** Optional inline error message displayed below the composer. */
  readonly errorMessage?: string;
  /** Extra class name merged onto the root wrapper. */
  readonly className?: string;
  /** Granular Tailwind class overrides per visual slot. */
  readonly classNames?: AiPromptClassNames;
  /** Optional HTML id for the textarea. */
  readonly id?: string;
  /** Automatically focuses the textarea on mount. Defaults to `false`. */
  readonly autoFocus?: boolean;
}