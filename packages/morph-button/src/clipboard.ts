/**
 * Copies text to the clipboard using `navigator.clipboard.writeText` with a
 * safe hidden-textarea `document.execCommand("copy")` fallback.
 */
export async function copyToClipboard(text: string): Promise<void> {
	if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
		await navigator.clipboard.writeText(text);
		return;
	}

	if (typeof document === "undefined") {
		throw new Error("Clipboard API unavailable");
	}

	const el = document.createElement("textarea");
	el.value = text;
	el.setAttribute("readonly", "");
	el.style.position = "fixed";
	el.style.opacity = "0";
	document.body.appendChild(el);
	el.select();

	try {
		const ok = document.execCommand("copy");
		if (!ok) {
			throw new Error("Copy command failed");
		}
	} finally {
		document.body.removeChild(el);
	}
}
