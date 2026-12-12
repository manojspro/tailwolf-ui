import { useCallback, useEffect, useRef, useState } from "react";
import { CheckIcon, CopyIcon } from "./icons.js";
import type { SmoothCodeBlockProps } from "./types.js";

async function copyTextSafe(text: string): Promise<boolean> {
	if (
		typeof navigator !== "undefined" &&
		navigator.clipboard !== undefined &&
		typeof navigator.clipboard.writeText === "function"
	) {
		try {
			await navigator.clipboard.writeText(text);
			return true;
		} catch {
			// Fall through to legacy textarea copy
		}
	}

	if (typeof document === "undefined") {
		return false;
	}

	try {
		const textarea = document.createElement("textarea");
		textarea.value = text;
		textarea.setAttribute("readonly", "");
		textarea.style.position = "fixed";
		textarea.style.opacity = "0";
		document.body.appendChild(textarea);
		textarea.select();
		const ok = document.execCommand("copy");
		document.body.removeChild(textarea);
		return ok;
	} catch {
		return false;
	}
}

export function DefaultCodeBlock({
	code,
	language,
	theme,
	className,
	copyLabel = "Copy",
	copiedLabel = "Copied",
}: SmoothCodeBlockProps) {
	const [copied, setCopied] = useState(false);
	const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

	useEffect(() => {
		return () => {
			if (timerRef.current !== null) {
				clearTimeout(timerRef.current);
			}
		};
	}, []);

	const handleCopy = useCallback(() => {
		void copyTextSafe(code).then((ok) => {
			if (!ok) {
				return;
			}
			setCopied(true);
			if (timerRef.current !== null) {
				clearTimeout(timerRef.current);
			}
			timerRef.current = setTimeout(() => {
				setCopied(false);
			}, 1800);
		});
	}, [code]);

	const displayLang = language.length > 0 ? language : "text";
	const wrapperClass = className
		? `${theme.codeBlock} ${className}`
		: theme.codeBlock;

	return (
		<div className={wrapperClass} data-language={displayLang}>
			<div className={theme.codeHeader}>
				<span className={theme.codeLang}>{displayLang}</span>
				<button
					aria-label={copied ? copiedLabel : `${copyLabel} ${displayLang} code`}
					className={theme.copyButton}
					onClick={handleCopy}
					type="button"
				>
					{copied ? <CheckIcon /> : <CopyIcon />}
					<span aria-live="polite">{copied ? copiedLabel : copyLabel}</span>
				</button>
			</div>
			<pre className={theme.codePre}>
				<code>{code}</code>
			</pre>
		</div>
	);
}
