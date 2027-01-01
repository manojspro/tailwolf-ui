import { afterEach, describe, expect, it, vi } from "vitest";
import {
	exportToCsv,
	formatCsv,
	resolveCellValue,
	resolveColumnLabel,
	sanitizeCsvCell,
} from "../src/csv.js";
import type { FlexTableCsvColumn } from "../src/types.js";

interface OrderRow {
	readonly id: string;
	readonly customer: string;
	readonly amount: number;
	readonly paid: boolean;
	readonly createdAt: Date;
	readonly notes?: string | null;
}

describe("CSV utilities & Excel formula-injection guard", () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	it("resolves cell values from property keys, functions, and undefined accessors", () => {
		const row = { id: "1", total: 420 };
		expect(resolveCellValue(row, "total")).toBe(420);
		expect(resolveCellValue(row, (r) => r.total * 2)).toBe(840);
		expect(resolveCellValue(row, undefined)).toBeUndefined();
	});

	it("resolves plain-text column labels with priority: mobileLabel -> string/number header -> id", () => {
		expect(
			resolveColumnLabel({ id: "amt", header: "Amount", mobileLabel: "Total" }),
		).toBe("Total");
		expect(resolveColumnLabel({ id: "amt", header: "Amount" })).toBe("Amount");
		expect(resolveColumnLabel({ id: "yr", header: 2026 })).toBe("2026");
		expect(
			resolveColumnLabel({
				id: "status",
				header: { type: "span" } as unknown as string,
			}),
		).toBe("status");
	});

	it("handles nulls, numbers, non-finite numbers, booleans, Dates, and RFC 4180 escaping", () => {
		expect(sanitizeCsvCell(null)).toBe("");
		expect(sanitizeCsvCell(undefined)).toBe("");
		expect(sanitizeCsvCell(1250.5)).toBe("1250.5");
		expect(sanitizeCsvCell(Number.NaN)).toBe("");
		expect(sanitizeCsvCell(Number.POSITIVE_INFINITY)).toBe("");
		expect(sanitizeCsvCell(true)).toBe("true");
		expect(sanitizeCsvCell(false)).toBe("false");
		expect(sanitizeCsvCell(new Date("2026-01-15T10:30:00.000Z"))).toBe(
			"2026-01-15T10:30:00.000Z",
		);
		expect(sanitizeCsvCell('Acme, "Pro"\nPlan')).toBe('"Acme, ""Pro""\nPlan"');
	});

	it("neutralizes Excel/Sheets formula-injection prefixes (=, +, -, @, tab, CR)", () => {
		expect(sanitizeCsvCell("=SUM(A1:A10)")).toBe("'=SUM(A1:A10)");
		expect(sanitizeCsvCell("+cmd|' /C calc'!A0")).toBe("'+cmd|' /C calc'!A0");
		expect(sanitizeCsvCell("-1+1")).toBe("'-1+1");
		expect(sanitizeCsvCell("@evil")).toBe("'@evil");
		expect(sanitizeCsvCell("\t1+1")).toBe("'\t1+1");
		expect(sanitizeCsvCell("\r=1+1")).toBe('"\'\r=1+1"');
	});

	it("formats rows with exportValue overrides and accessor fallback", () => {
		const rows: readonly OrderRow[] = [
			{
				id: "ORD-1",
				customer: "=EVIL()",
				amount: 999,
				paid: true,
				createdAt: new Date("2026-03-01T00:00:00.000Z"),
				notes: "VIP, Priority",
			},
		];
		const cols: readonly FlexTableCsvColumn<OrderRow>[] = [
			{ id: "id", header: "Order ID", accessor: "id" },
			{ id: "customer", header: "Customer", accessor: "customer" },
			{
				id: "amount",
				header: "Amount",
				accessor: "amount",
				exportValue: (r) => `₹${r.amount}`,
			},
			{ id: "paid", header: "Paid", accessor: "paid" },
			{ id: "notes", header: "Notes", accessor: "notes" },
		];

		const csv = formatCsv(rows, cols);
		expect(csv).toBe(
			'Order ID,Customer,Amount,Paid,Notes\r\nORD-1,\'=EVIL(),₹999,true,"VIP, Priority"',
		);
	});

	it("triggers a browser CSV download with UTF-8 BOM and appends .csv if missing", () => {
		const createObjectURL = vi.fn(() => "blob:mock-csv");
		const revokeObjectURL = vi.fn();
		Object.defineProperty(URL, "createObjectURL", {
			configurable: true,
			value: createObjectURL,
		});
		Object.defineProperty(URL, "revokeObjectURL", {
			configurable: true,
			value: revokeObjectURL,
		});

		const clickSpy = vi
			.spyOn(HTMLAnchorElement.prototype, "click")
			.mockImplementation(() => {});

		const rows = [{ id: "1", name: "TailWolf" }];
		const cols: readonly FlexTableCsvColumn<(typeof rows)[number]>[] = [
			{ id: "id", header: "ID", accessor: "id" },
			{ id: "name", header: "Name", accessor: "name" },
		];

		const result = exportToCsv(rows, cols, { filename: "orders-report" });
		expect(result).toBe("ID,Name\r\n1,TailWolf");
		expect(createObjectURL).toHaveBeenCalledTimes(1);
		expect(clickSpy).toHaveBeenCalledTimes(1);
		expect(revokeObjectURL).toHaveBeenCalledWith("blob:mock-csv");

		const noBom = exportToCsv(rows, cols, {
			filename: "already.csv",
			includeBom: false,
		});
		expect(noBom).toBe("ID,Name\r\n1,TailWolf");
		expect(createObjectURL).toHaveBeenCalledTimes(2);
	});

	it("returns CSV safely when document is unavailable (SSR / Node)", () => {
		const originalDoc = globalThis.document;
		vi.stubGlobal("document", undefined);
		try {
			const csv = exportToCsv(
				[{ id: "1" }],
				[{ id: "id", header: "ID", accessor: "id" }],
			);
			expect(csv).toBe("ID\r\n1");
		} finally {
			vi.stubGlobal("document", originalDoc);
		}
	});
});
