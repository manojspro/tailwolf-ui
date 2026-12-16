import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AiPromptBox } from "../src/index.js";

function makeFile(name: string, sizeBytes: number, type: string): File {
	const file = new File(["x"], name, { type });
	Object.defineProperty(file, "size", {
		configurable: true,
		value: sizeBytes,
	});
	return file;
}

afterEach(() => {
	cleanup();
	vi.restoreAllMocks();
});

describe("AiPromptBox attachments, validation & memory cleanup", () => {
	it("handles clipboard image paste, drag-and-drop, file picker, and revokes Object URLs on remove/submit/unmount", () => {
		let urlCounter = 0;
		const createUrl = vi
			.spyOn(URL, "createObjectURL")
			.mockImplementation(() => `blob:mock-${++urlCounter}`);
		const revokeUrl = vi
			.spyOn(URL, "revokeObjectURL")
			.mockImplementation(() => {});

		const onSubmit = vi.fn();
		const { container, unmount } = render(
			<AiPromptBox accept="image/*,.pdf,text/plain" onSubmit={onSubmit} />,
		);

		const textarea = screen.getByRole("textbox");
		const form = container.querySelector("form") as HTMLFormElement;

		// 1. Clipboard screenshot paste
		const shot = makeFile("screen.png", 2048, "image/png");
		fireEvent.paste(textarea, {
			clipboardData: { files: [shot] },
		});
		expect(createUrl).toHaveBeenCalledTimes(1);
		expect(screen.getByAltText("screen.png")).toBeTruthy();
		expect(screen.getByText("2.0 KB")).toBeTruthy();

		// Removing chip revokes its Object URL immediately
		fireEvent.click(screen.getByRole("button", { name: "Remove screen.png" }));
		expect(revokeUrl).toHaveBeenCalledWith("blob:mock-1");
		expect(screen.queryByAltText("screen.png")).toBeNull();

		// 2. Drag-and-drop (image + non-image doc) + dragLeave
		const doc = makeFile("notes.pdf", 2 * 1024 * 1024, "application/pdf");
		const pic = makeFile("chart.png", 512, "image/png");
		fireEvent.dragOver(form, { dataTransfer: { files: [doc, pic] } });
		expect(form.getAttribute("data-dragging")).toBe("true");
		fireEvent.dragLeave(form, { relatedTarget: null });
		expect(form.getAttribute("data-dragging")).toBe("false");

		fireEvent.drop(form, { dataTransfer: { files: [doc, pic] } });
		expect(screen.getByText("notes.pdf")).toBeTruthy();
		expect(screen.getByText("2.0 MB")).toBeTruthy();
		expect(screen.getByText("512 B")).toBeTruthy();

		// Attachments-only submit succeeds and revokes URLs on clear
		fireEvent.click(screen.getByRole("button", { name: "Send prompt" }));
		expect(onSubmit).toHaveBeenCalledTimes(1);
		expect(onSubmit.mock.calls[0]?.[0]?.attachments).toHaveLength(2);
		expect(revokeUrl).toHaveBeenCalledWith("blob:mock-2");

		// 3. File picker upload + unmount revokes remaining Object URL
		const fileInput = container.querySelector(
			'input[type="file"]',
		) as HTMLInputElement;
		fireEvent.click(screen.getByRole("button", { name: "Attach files" }));
		const third = makeFile("unmount.png", 100, "image/png");
		fireEvent.change(fileInput, { target: { files: [third] } });
		expect(screen.getByAltText("unmount.png")).toBeTruthy();

		unmount();
		expect(revokeUrl).toHaveBeenCalledWith("blob:mock-3");
	});

	it("enforces maxFiles, maxFileSizeBytes, accept rules, and ignores paste/drop when disabled", () => {
		const onAttachmentError = vi.fn();
		const { container, rerender } = render(
			<AiPromptBox
				accept="image/*,.txt"
				maxFileSizeBytes={1024}
				maxFiles={1}
				onAttachmentError={onAttachmentError}
			/>,
		);

		const textarea = screen.getByRole("textbox");
		const form = container.querySelector("form") as HTMLFormElement;

		// Invalid file type
		fireEvent.paste(textarea, {
			clipboardData: {
				files: [makeFile("virus.exe", 100, "application/x-msdownload")],
			},
		});
		expect(onAttachmentError).toHaveBeenLastCalledWith(
			expect.objectContaining({ code: "invalid-type", fileName: "virus.exe" }),
		);

		// Oversized file
		fireEvent.paste(textarea, {
			clipboardData: { files: [makeFile("huge.txt", 5000, "text/plain")] },
		});
		expect(onAttachmentError).toHaveBeenLastCalledWith(
			expect.objectContaining({ code: "max-size", fileName: "huge.txt" }),
		);

		// Valid file + exceeding maxFiles
		fireEvent.drop(form, {
			dataTransfer: {
				files: [
					makeFile("ok.txt", 200, "text/plain"),
					makeFile("extra.txt", 200, "text/plain"),
				],
			},
		});
		expect(onAttachmentError).toHaveBeenLastCalledWith(
			expect.objectContaining({ code: "max-files", fileName: "extra.txt" }),
		);
		expect(screen.getByRole("alert").textContent).toContain("Maximum 1 files");

		// Disabled mode ignores paste & drop
		rerender(
			<AiPromptBox onAttachmentError={onAttachmentError} status="disabled" />,
		);
		fireEvent.paste(textarea, {
			clipboardData: { files: [makeFile("ignored.txt", 50, "text/plain")] },
		});
		fireEvent.dragOver(form, { dataTransfer: { files: [] } });
		fireEvent.drop(form, {
			dataTransfer: { files: [makeFile("ignored2.txt", 50, "text/plain")] },
		});
		expect(screen.queryByText("ignored.txt")).toBeNull();
	});
});
