import { useCallback, useEffect, useRef, useState } from "react";
import type { AiPromptAttachment, AiPromptAttachmentError } from "./types.js";

const DEFAULT_MAX_FILES = 5;
const DEFAULT_MAX_BYTES = 10 * 1024 * 1024;

export function formatFileSize(bytes: number): string {
	if (bytes < 1024) {
		return `${bytes} B`;
	}
	if (bytes < 1024 * 1024) {
		return `${(bytes / 1024).toFixed(1)} KB`;
	}
	return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function matchesAccept(file: File, accept: string | undefined): boolean {
	if (accept === undefined || accept.trim().length === 0) {
		return true;
	}
	const tokens = accept
		.split(",")
		.map((t) => t.trim().toLowerCase())
		.filter(Boolean);
	const fileType = file.type.toLowerCase();
	const fileName = file.name.toLowerCase();

	return tokens.some((rule) => {
		if (rule === "*" || rule === "*/*") {
			return true;
		}
		if (rule.endsWith("/*")) {
			return fileType.startsWith(rule.slice(0, -1));
		}
		if (rule.startsWith(".")) {
			return fileName.endsWith(rule);
		}
		return fileType === rule;
	});
}

function safeCreateObjectUrl(file: File): string | undefined {
	if (
		!file.type.startsWith("image/") ||
		typeof URL === "undefined" ||
		typeof URL.createObjectURL !== "function"
	) {
		return undefined;
	}
	try {
		return URL.createObjectURL(file);
	} catch {
		return undefined;
	}
}

function safeRevokeObjectUrl(url: string | undefined): void {
	if (
		url !== undefined &&
		typeof URL !== "undefined" &&
		typeof URL.revokeObjectURL === "function"
	) {
		URL.revokeObjectURL(url);
	}
}

export function useAttachments(options: {
	readonly accept: string | undefined;
	readonly maxFiles: number | undefined;
	readonly maxFileSizeBytes: number | undefined;
	readonly onError: ((err: AiPromptAttachmentError) => void) | undefined;
}) {
	const maxFiles = options.maxFiles ?? DEFAULT_MAX_FILES;
	const maxBytes = options.maxFileSizeBytes ?? DEFAULT_MAX_BYTES;

	const [attachments, setAttachments] = useState<readonly AiPromptAttachment[]>(
		[],
	);
	const [attachmentError, setAttachmentError] = useState<string | null>(null);
	const urlsRef = useRef<Set<string>>(new Set());
	const seqRef = useRef(0);

	useEffect(() => {
		const activeUrls = urlsRef.current;
		return () => {
			for (const url of activeUrls) {
				safeRevokeObjectUrl(url);
			}
			activeUrls.clear();
		};
	}, []);

	const reportError = useCallback(
		(err: AiPromptAttachmentError) => {
			setAttachmentError(err.message);
			options.onError?.(err);
		},
		[options.onError],
	);

	const addFiles = useCallback(
		(incoming: Iterable<File>) => {
			const files = Array.from(incoming);
			if (files.length === 0) {
				return;
			}
			setAttachmentError(null);
			setAttachments((prev) => {
				const next = [...prev];
				for (const file of files) {
					if (next.length >= maxFiles) {
						reportError({
							code: "max-files",
							message: `Maximum ${maxFiles} files allowed.`,
							fileName: file.name,
						});
						break;
					}
					if (!matchesAccept(file, options.accept)) {
						reportError({
							code: "invalid-type",
							message: `"${file.name}" is not an accepted file type.`,
							fileName: file.name,
						});
						continue;
					}
					if (file.size > maxBytes) {
						reportError({
							code: "max-size",
							message: `"${file.name}" exceeds the ${formatFileSize(maxBytes)} limit.`,
							fileName: file.name,
						});
						continue;
					}
					const previewUrl = safeCreateObjectUrl(file);
					if (previewUrl !== undefined) {
						urlsRef.current.add(previewUrl);
					}
					seqRef.current += 1;
					next.push({
						id: `att-${seqRef.current}-${file.name}`,
						file,
						name: file.name,
						size: file.size,
						type: file.type,
						...(previewUrl !== undefined ? { previewUrl } : {}),
					});
				}
				return next;
			});
		},
		[maxFiles, maxBytes, options.accept, reportError],
	);

	const removeAttachment = useCallback((id: string) => {
		setAttachments((prev) => {
			const target = prev.find((item) => item.id === id);
			if (target?.previewUrl !== undefined) {
				safeRevokeObjectUrl(target.previewUrl);
				urlsRef.current.delete(target.previewUrl);
			}
			return prev.filter((item) => item.id !== id);
		});
		setAttachmentError(null);
	}, []);

	const clearAttachments = useCallback(() => {
		for (const url of urlsRef.current) {
			safeRevokeObjectUrl(url);
		}
		urlsRef.current.clear();
		setAttachments([]);
		setAttachmentError(null);
	}, []);

	return {
		attachments,
		attachmentError,
		addFiles,
		removeAttachment,
		clearAttachments,
	};
}
