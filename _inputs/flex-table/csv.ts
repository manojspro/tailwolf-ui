import type { ExportToCsvOptions, FlexTableCsvColumn } from "./types.js";

const FORMULA_PREFIX_RE = /^[=+\-@\t\r]/;
const RFC4180_ESCAPE_RE = /[",\r\n]/;

/** Extracts the raw cell value from a row using `accessor`. */
export function resolveCellValue<T>(
	row: T,
	accessor: FlexTableCsvColumn<T>["accessor"],
): unknown {
	if (accessor === undefined) return undefined;
	if (typeof accessor === "function") return accessor(row);
	return row[accessor];
}

/**
 * Sanitizes and RFC 4180-escapes a single CSV cell value.
 * Neutralizes dangerous leading Excel/Sheets formula triggers (`=`, `+`, `-`, `@`, `\t`, `\r`)
 * by prefixing a single quote `'`.
 */
export function sanitizeCsvCell(value: unknown): string {
	if (value === null || value === undefined) return "";

	let raw: string;
	if (typeof value === "number") {
		raw = Number.isFinite(value) ? String(value) : "";
	} else if (typeof value === "boolean") {
		raw = value ? "true" : "false";
	} else if (value instanceof Date) {
		raw = value.toISOString();
	} else {
		raw = String(value);
		if (FORMULA_PREFIX_RE.test(raw)) {
			raw = `'${raw}`;
		}
	}

	if (RFC4180_ESCAPE_RE.test(raw)) {
		return `"${raw.replace(/"/g, '""')}"`;
	}
	return raw;
}

/** Resolves a clean plain-text column label for CSV headers and mobile cards. */
export function resolveColumnLabel<T>(column: FlexTableCsvColumn<T>): string {
	if (column.mobileLabel) return column.mobileLabel;
	if (typeof column.header === "string" || typeof column.header === "number") {
		return String(column.header);
	}
	return column.id;
}

/** Formats rows and columns into an RFC 4180, formula-injection-safe CSV string. */
export function formatCsv<T>(
	rows: readonly T[],
	columns: readonly FlexTableCsvColumn<T>[],
): string {
	const headerLine = columns
		.map((col) => sanitizeCsvCell(resolveColumnLabel(col)))
		.join(",");

	const dataLines = rows.map((row) =>
		columns
			.map((col) => {
				const value = col.exportValue
					? col.exportValue(row)
					: resolveCellValue(row, col.accessor);
				return sanitizeCsvCell(value);
			})
			.join(","),
	);

	return [headerLine, ...dataLines].join("\r\n");
}

/**
 * Triggers a browser CSV file download with formula-injection protection and optional UTF-8 BOM.
 * Returns the generated CSV string (useful for testing or custom handling).
 */
export function exportToCsv<T>(
	rows: readonly T[],
	columns: readonly FlexTableCsvColumn<T>[],
	options: ExportToCsvOptions = {},
): string {
	const csv = formatCsv(rows, columns);
	if (typeof document === "undefined" || typeof URL === "undefined") {
		return csv;
	}

	const rawName = options.filename?.trim() || "export.csv";
	const filename = rawName.toLowerCase().endsWith(".csv")
		? rawName
		: `${rawName}.csv`;
	const payload = options.includeBom === false ? csv : `\uFEFF${csv}`;
	const blob = new Blob([payload], { type: "text/csv;charset=utf-8;" });
	const url = URL.createObjectURL(blob);

	const link = document.createElement("a");
	link.href = url;
	link.download = filename;
	link.style.display = "none";
	document.body.appendChild(link);
	link.click();
	document.body.removeChild(link);
	URL.revokeObjectURL(url);

	return csv;
}
