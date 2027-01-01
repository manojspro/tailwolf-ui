import {
	cleanup,
	fireEvent,
	render,
	screen,
	within,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
	FLEX_TABLE_PALETTES,
	FLEX_TABLE_SHADOWS,
	FLEX_TABLE_VARIANTS,
	FlexTable,
	type FlexTableColumn,
	type FlexTableFilter,
	type FlexTablePalette,
	type FlexTableShadow,
	type FlexTableVariant,
} from "../src/index.js";

interface Order {
	readonly id: string;
	readonly customer: string;
	readonly plan: string;
	readonly status: "paid" | "pending" | "refunded";
	readonly amount: number;
	readonly active: boolean;
	readonly createdAt: Date;
	readonly note?: string | null;
}

const ORDERS: readonly Order[] = [
	{
		id: "ORD-101",
		customer: "Aarav Sharma",
		plan: "Pro Annual",
		status: "paid",
		amount: 4999,
		active: true,
		createdAt: new Date("2026-01-10T00:00:00Z"),
		note: "Priority onboarding",
	},
	{
		id: "ORD-102",
		customer: "Maya Lin",
		plan: "Team Monthly",
		status: "pending",
		amount: 1200,
		active: false,
		createdAt: new Date("2026-01-12T00:00:00Z"),
		note: null,
	},
	{
		id: "ORD-103",
		customer: "Rohan Verma",
		plan: "Enterprise",
		status: "paid",
		amount: 14900,
		active: true,
		createdAt: new Date("2026-01-08T00:00:00Z"),
		note: "GST invoice issued",
	},
	{
		id: "ORD-104",
		customer: "Elena Costa",
		plan: "Starter",
		status: "refunded",
		amount: 490,
		active: false,
		createdAt: new Date("2026-01-15T00:00:00Z"),
	},
];

const COLUMNS: readonly FlexTableColumn<Order>[] = [
	{
		id: "customer",
		header: "Customer",
		accessor: "customer",
		sortable: true,
		mobilePriority: "primary",
	},
	{
		id: "id",
		header: "Order ID",
		accessor: "id",
		mobilePriority: "primary",
	},
	{
		id: "status",
		header: "Status",
		accessor: "status",
		sortable: true,
		mobilePriority: "secondary",
		cell: (row) => <span data-status={row.status}>{row.status}</span>,
	},
	{
		id: "amount",
		header: "Amount",
		accessor: "amount",
		sortable: true,
		align: "right",
		mobileLabel: "Total",
		mobilePriority: "secondary",
		cell: (row) => `₹${row.amount}`,
		exportValue: (row) => row.amount,
	},
	{
		id: "plan",
		header: "Plan",
		accessor: "plan",
		mobilePriority: "hidden",
	},
	{
		id: "note",
		header: "Note",
		accessor: "note",
		sortable: true,
		searchable: false,
		mobilePriority: "hidden",
	},
];

const FILTERS: readonly FlexTableFilter<Order>[] = [
	{ id: "all", label: "All" },
	{ id: "paid", label: "Paid", predicate: (r) => r.status === "paid" },
	{ id: "pending", label: "Pending", predicate: (r) => r.status === "pending" },
	{ id: "custom", label: "VIP", predicate: (r) => r.amount > 10000, count: 99 },
];

describe("<FlexTable />", () => {
	afterEach(() => {
		cleanup();
		vi.restoreAllMocks();
	});

	it("renders semantic desktop <table> and mobile <ul> card deck with mobilePriority rules", () => {
		const { container } = render(
			<FlexTable
				caption="SaaS Orders"
				cardBreakpointPx={720}
				columns={COLUMNS}
				data={ORDERS}
				getRowId={(r) => r.id}
				maxHeight={360}
			/>,
		);

		const section = screen.getByRole("region", { name: "SaaS Orders" });
		expect(section.getAttribute("data-twft-bp")).toBe("720");
		expect(section.getAttribute("data-twft-mode")).toBe("auto");

		const tableView = container.querySelector('[data-twft-view="table"]');
		const cardsView = container.querySelector('[data-twft-view="cards"]');
		expect(tableView).toBeTruthy();
		expect(cardsView).toBeTruthy();

		if (!tableView || !cardsView) throw new Error("Missing views");

		expect(within(tableView as HTMLElement).getByText("Plan")).toBeTruthy();
		expect(
			within(tableView as HTMLElement).getAllByText("—").length,
		).toBeGreaterThan(0);

		const cards = cardsView.querySelectorAll("article");
		expect(cards.length).toBe(ORDERS.length);
		expect(within(cardsView as HTMLElement).queryByText("Plan")).toBeNull();

		const totalLabels = Array.from(cardsView.querySelectorAll("dt")).filter(
			(el) => el.textContent === "Total",
		);
		expect(totalLabels.length).toBe(ORDERS.length);

		const svgs = container.querySelectorAll("svg");
		for (const svg of svgs) {
			expect(svg.getAttribute("aria-hidden")).toBe("true");
		}
	});

	it("falls back to first column as card header when no mobilePriority='primary' is provided", () => {
		const simpleCols: readonly FlexTableColumn<Order>[] = [
			{ id: "customer", header: "Customer", accessor: "customer" },
			{ id: "amount", header: "Amount", accessor: "amount", align: "right" },
		];
		render(
			<FlexTable
				columns={simpleCols}
				data={ORDERS.slice(0, 1)}
				getRowId={(r) => r.id}
				viewMode="cards"
			/>,
		);
		expect(screen.getByText("Aarav Sharma")).toBeTruthy();
		expect(screen.getByText("4999")).toBeTruthy();
		expect(document.querySelector("table")).toBeNull();
	});

	it("supports desktop sorting cycle (asc -> desc -> none), Mobile Sort Bar sync, Dates, Booleans, nulls, and custom sortFn", () => {
		const extraCols: readonly FlexTableColumn<Order>[] = [
			...COLUMNS,
			{
				id: "createdAt",
				header: "Date",
				accessor: "createdAt",
				sortable: true,
			},
			{
				id: "active",
				header: "Active",
				accessor: "active",
				sortable: true,
			},
			{
				id: "custom",
				header: "Custom",
				accessor: "customer",
				sortable: true,
				sortFn: (a, b) => a.amount - b.amount,
			},
		];

		const onSortChange = vi.fn();
		const { container } = render(
			<FlexTable
				columns={extraCols}
				data={ORDERS}
				getRowId={(r) => r.id}
				onSortChange={onSortChange}
			/>,
		);

		const amountHeader = screen.getByRole("columnheader", { name: "Amount" });
		expect(amountHeader.getAttribute("aria-sort")).toBe("none");

		const amountBtn = within(amountHeader).getByRole("button");
		fireEvent.click(amountBtn);
		expect(amountHeader.getAttribute("aria-sort")).toBe("ascending");
		expect(onSortChange).toHaveBeenLastCalledWith({
			columnId: "amount",
			direction: "asc",
		});

		const firstRowAfterAsc = container.querySelector("tbody tr");
		expect(firstRowAfterAsc?.textContent).toContain("Elena Costa");

		fireEvent.click(amountBtn);
		expect(amountHeader.getAttribute("aria-sort")).toBe("descending");
		expect(container.querySelector("tbody tr")?.textContent).toContain(
			"Rohan Verma",
		);

		fireEvent.click(amountBtn);
		expect(amountHeader.getAttribute("aria-sort")).toBe("none");
		expect(onSortChange).toHaveBeenLastCalledWith(null);

		const mobileSortSelect = screen.getByLabelText("Sort by:");
		fireEvent.change(mobileSortSelect, { target: { value: "customer" } });
		expect(onSortChange).toHaveBeenLastCalledWith({
			columnId: "customer",
			direction: "asc",
		});

		const dirBtn = screen.getByRole("button", {
			name: /Toggle sort direction/,
			hidden: true,
		});
		expect(dirBtn.textContent).toBe("↑");
		fireEvent.click(dirBtn);
		expect(dirBtn.textContent).toBe("↓");
		fireEvent.click(dirBtn);
		expect(dirBtn.textContent).toBe("↑");

		fireEvent.change(mobileSortSelect, { target: { value: "" } });
		expect(onSortChange).toHaveBeenLastCalledWith(null);

		fireEvent.click(
			within(screen.getByRole("columnheader", { name: "Note" })).getByRole(
				"button",
			),
		);
		expect(container.querySelector("tbody tr")?.textContent).toContain(
			"Rohan Verma",
		);

		fireEvent.click(
			within(screen.getByRole("columnheader", { name: "Date" })).getByRole(
				"button",
			),
		);
		expect(container.querySelector("tbody tr")?.textContent).toContain(
			"Rohan Verma",
		);

		fireEvent.click(
			within(screen.getByRole("columnheader", { name: "Active" })).getByRole(
				"button",
			),
		);
		fireEvent.click(
			within(screen.getByRole("columnheader", { name: "Custom" })).getByRole(
				"button",
			),
		);
		expect(container.querySelector("tbody tr")?.textContent).toContain(
			"Elena Costa",
		);
	});

	it("supports manualSorting and manualFiltering without mutating client rows", () => {
		const onSortChange = vi.fn();
		const onFilterChange = vi.fn();
		const onSearchChange = vi.fn();
		const { container } = render(
			<FlexTable
				activeFilterId="paid"
				columns={COLUMNS}
				data={ORDERS}
				filters={FILTERS}
				getRowId={(r) => r.id}
				manualFiltering
				manualSorting
				onFilterChange={onFilterChange}
				onSearchChange={onSearchChange}
				onSortChange={onSortChange}
				search="nonexistent"
				searchable
				sort={{ columnId: "amount", direction: "desc" }}
			/>,
		);

		expect(container.querySelectorAll("tbody tr").length).toBe(ORDERS.length);
		expect(container.querySelector("tbody tr")?.textContent).toContain(
			"Aarav Sharma",
		);

		fireEvent.click(
			within(screen.getByRole("columnheader", { name: "Amount" })).getByRole(
				"button",
			),
		);
		expect(onSortChange).toHaveBeenCalledWith(null);

		fireEvent.click(screen.getByRole("button", { name: /Pending/ }));
		expect(onFilterChange).toHaveBeenCalledWith("pending");
	});

	it("handles instant search, clear button, quick filter pills, noResultsState & Clear filters recovery", () => {
		render(
			<FlexTable
				columns={COLUMNS}
				data={ORDERS}
				filters={FILTERS}
				getRowId={(r) => r.id}
				searchable
				searchPlaceholder="Search orders..."
				viewMode="table"
			/>,
		);

		expect(screen.getByText("99")).toBeTruthy();

		const paidPill = screen.getByRole("button", { name: /Paid/ });
		fireEvent.click(paidPill);
		expect(paidPill.getAttribute("aria-pressed")).toBe("true");
		expect(screen.getByText("Aarav Sharma")).toBeTruthy();
		expect(screen.queryByText("Maya Lin")).toBeNull();

		const searchInput = screen.getByPlaceholderText("Search orders...");
		fireEvent.change(searchInput, { target: { value: "NonExistentQuery" } });
		expect(screen.getByText("No matching rows found")).toBeTruthy();

		fireEvent.click(screen.getByRole("button", { name: "Clear search" }));
		expect(screen.getByText("Aarav Sharma")).toBeTruthy();

		fireEvent.change(searchInput, { target: { value: "Priority onboarding" } });
		expect(screen.getByText("No matching rows found")).toBeTruthy();

		fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));
		expect(screen.getByText("Maya Lin")).toBeTruthy();
	});

	it("renders custom emptyState, custom noResultsState, and loading zero-CLS skeletons", () => {
		const { rerender } = render(
			<FlexTable
				columns={COLUMNS}
				data={[]}
				emptyState={<div>Custom empty inbox</div>}
				getRowId={(r) => r.id}
				paginate
				viewMode="table"
			/>,
		);
		expect(screen.getByText("Custom empty inbox")).toBeTruthy();
		expect(screen.getByText("Showing 0–0 of 0")).toBeTruthy();

		rerender(
			<FlexTable
				columns={COLUMNS}
				data={[]}
				getRowId={(r) => r.id}
				viewMode="table"
			/>,
		);
		expect(screen.getByText("No data available")).toBeTruthy();

		rerender(
			<FlexTable
				columns={COLUMNS}
				data={ORDERS}
				getRowId={(r) => r.id}
				noResultsState={<div>Custom zero match</div>}
				search="zzzzz"
				searchable
				viewMode="table"
			/>,
		);
		expect(screen.getByText("Custom zero match")).toBeTruthy();

		const { container } = render(
			<FlexTable
				columns={COLUMNS}
				data={ORDERS}
				getRowId={(r) => r.id}
				loading
				renderExpandedRow={(r) => <div>{r.plan}</div>}
				selectable
				skeletonRows={3}
			/>,
		);
		const busyRegion = container.querySelector('[aria-busy="true"]');
		expect(busyRegion).toBeTruthy();
		expect(container.querySelectorAll("tbody tr").length).toBe(3);
		expect(container.querySelectorAll("ul li").length).toBe(3);
	});

	it("synchronizes bulk selection across desktop table & mobile cards with indeterminate Select All and bulk actions", () => {
		const onSelectionChange = vi.fn();
		const bulkActionSpy = vi.fn();

		render(
			<FlexTable
				columns={COLUMNS}
				data={ORDERS}
				getRowId={(r) => r.id}
				onSelectionChange={onSelectionChange}
				renderBulkActions={(selectedRows, clearSelection) => (
					<button
						onClick={() => {
							bulkActionSpy(selectedRows.length);
							clearSelection();
						}}
						type="button"
					>
						Archive ({selectedRows.length})
					</button>
				)}
				selectable
			/>,
		);

		const rowBox = screen.getByLabelText(
			"Select row ORD-101",
		) as HTMLInputElement;
		const cardBox = screen.getByLabelText(
			"Select card ORD-101",
		) as HTMLInputElement;
		const selectAllBox = screen.getByLabelText(
			"Select all rows on page",
		) as HTMLInputElement;

		fireEvent.click(rowBox);
		expect(rowBox.checked).toBe(true);
		expect(cardBox.checked).toBe(true);
		expect(selectAllBox.indeterminate).toBe(true);
		expect(onSelectionChange).toHaveBeenLastCalledWith(
			["ORD-101"],
			[ORDERS[0]],
		);

		fireEvent.click(selectAllBox);
		expect(selectAllBox.checked).toBe(true);
		expect(screen.getByRole("button", { name: "Archive (4)" })).toBeTruthy();

		fireEvent.click(selectAllBox);
		expect(selectAllBox.checked).toBe(false);

		fireEvent.click(cardBox);
		fireEvent.click(screen.getByRole("button", { name: "Archive (1)" }));
		expect(bulkActionSpy).toHaveBeenCalledWith(1);
		expect(rowBox.checked).toBe(false);

		fireEvent.click(rowBox);
		fireEvent.click(screen.getByRole("button", { name: "Clear" }));
		expect(rowBox.checked).toBe(false);
	});

	it("expands and collapses inline details on both desktop rows and mobile cards", () => {
		const onExpandedChange = vi.fn();
		render(
			<FlexTable
				columns={COLUMNS}
				data={ORDERS.slice(0, 2)}
				getRowId={(r) => r.id}
				onExpandedChange={onExpandedChange}
				renderExpandedRow={(row) => (
					<div data-testid={`detail-${row.id}`}>Detail for {row.plan}</div>
				)}
			/>,
		);

		const expandDesktop = screen.getByRole("button", {
			name: "Expand details for ORD-101",
		});
		expect(expandDesktop.getAttribute("aria-expanded")).toBe("false");

		fireEvent.click(expandDesktop);
		expect(expandDesktop.getAttribute("aria-expanded")).toBe("true");
		expect(screen.getAllByTestId("detail-ORD-101").length).toBe(2);
		expect(onExpandedChange).toHaveBeenLastCalledWith(["ORD-101"]);

		const collapseCard = screen.getByRole("button", {
			name: "Collapse card details for ORD-101",
			hidden: true,
		});
		fireEvent.click(collapseCard);
		expect(screen.queryByTestId("detail-ORD-101")).toBeNull();
	});

	it("paginates rows, updates pageSize, and supports manualPagination", () => {
		const onPageChange = vi.fn();
		const onPageSizeChange = vi.fn();

		const { rerender } = render(
			<FlexTable
				columns={COLUMNS}
				data={ORDERS}
				getRowId={(r) => r.id}
				onPageChange={onPageChange}
				pageSize={2}
				pageSizeOptions={[2, 4]}
				paginate
				viewMode="table"
			/>,
		);

		expect(screen.getByText("Showing 1–2 of 4")).toBeTruthy();
		expect(screen.getByText("Page 1 / 2")).toBeTruthy();
		expect(screen.queryByText("Rohan Verma")).toBeNull();

		fireEvent.click(screen.getByRole("button", { name: "Next" }));
		expect(screen.getByText("Showing 3–4 of 4")).toBeTruthy();
		expect(screen.getByText("Rohan Verma")).toBeTruthy();

		fireEvent.click(screen.getByRole("button", { name: "Previous" }));
		expect(screen.getByText("Aarav Sharma")).toBeTruthy();

		fireEvent.change(screen.getByLabelText("Rows:"), {
			target: { value: "4" },
		});
		expect(screen.getByText("Showing 1–4 of 4")).toBeTruthy();

		rerender(
			<FlexTable
				columns={COLUMNS}
				data={ORDERS.slice(0, 2)}
				getRowId={(r) => r.id}
				manualPagination
				onPageChange={onPageChange}
				onPageSizeChange={onPageSizeChange}
				page={1}
				pageSize={2}
				pageSizeOptions={[2, 10]}
				paginate
				totalItems={20}
				viewMode="table"
			/>,
		);
		expect(screen.getByText("Showing 1–2 of 20")).toBeTruthy();
		expect(screen.getByText("Page 1 / 10")).toBeTruthy();
		fireEvent.change(screen.getByLabelText("Rows:"), {
			target: { value: "10" },
		});
		expect(onPageSizeChange).toHaveBeenCalledWith(10);
	});

	it("supports view switcher toggle, CSV export button (all vs selected), and row/card click with interactive guard", () => {
		const createObjectURL = vi.fn(() => "blob:table-csv");
		const revokeObjectURL = vi.fn();
		Object.defineProperty(URL, "createObjectURL", {
			configurable: true,
			value: createObjectURL,
		});
		Object.defineProperty(URL, "revokeObjectURL", {
			configurable: true,
			value: revokeObjectURL,
		});
		vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});

		const onRowClick = vi.fn();
		render(
			<FlexTable
				columns={COLUMNS}
				csvFilename="saas-orders"
				data={ORDERS}
				enableCsvExport
				getRowId={(r) => r.id}
				onRowClick={onRowClick}
				selectable
				showViewToggle
				toolbarActions={<span>Extra Slot</span>}
			/>,
		);

		expect(screen.getByText("Extra Slot")).toBeTruthy();

		fireEvent.click(screen.getByRole("button", { name: "Export CSV" }));
		expect(createObjectURL).toHaveBeenCalledTimes(1);

		const checkbox = screen.getByLabelText("Select row ORD-101");
		fireEvent.click(checkbox);
		expect(onRowClick).not.toHaveBeenCalled();

		const exportSelectedBtn = screen.getByRole("button", {
			name: "Export CSV (1)",
		});
		fireEvent.click(exportSelectedBtn);
		expect(createObjectURL).toHaveBeenCalledTimes(2);

		const firstCell = screen.getAllByText("Aarav Sharma")[0];
		if (!firstCell) throw new Error("Cell missing");
		fireEvent.click(firstCell);
		expect(onRowClick).toHaveBeenCalledWith(ORDERS[0]);

		const firstRow = firstCell.closest("tr");
		if (!firstRow) throw new Error("Row missing");
		fireEvent.keyDown(firstRow, { key: "Enter" });
		expect(onRowClick).toHaveBeenCalledTimes(2);
		fireEvent.keyDown(firstRow, { key: " " });
		expect(onRowClick).toHaveBeenCalledTimes(3);

		fireEvent.click(screen.getByRole("button", { name: "Cards view" }));
		expect(document.querySelector("table")).toBeNull();
		const cardArticle = screen.getByText("Aarav Sharma").closest("article");
		if (!cardArticle) throw new Error("Card missing");
		fireEvent.click(cardArticle);
		expect(onRowClick).toHaveBeenCalledTimes(4);
		fireEvent.keyDown(cardArticle, { key: "Enter" });
		expect(onRowClick).toHaveBeenCalledTimes(5);

		fireEvent.click(screen.getByRole("button", { name: "Table view" }));
		expect(document.querySelector("table")).toBeTruthy();
	});

	it("renders all 6 visual variants, 12 palettes, and 5 shadow modes cleanly", () => {
		const variants = Object.keys(FLEX_TABLE_VARIANTS) as FlexTableVariant[];
		const palettes = Object.keys(FLEX_TABLE_PALETTES) as FlexTablePalette[];
		const shadows = Object.keys(FLEX_TABLE_SHADOWS) as FlexTableShadow[];

		expect(variants.length).toBe(6);
		expect(palettes.length).toBe(12);
		expect(shadows.length).toBe(5);

		for (const variant of variants) {
			const { container, unmount } = render(
				<FlexTable
					columns={COLUMNS.slice(0, 2)}
					data={ORDERS.slice(0, 1)}
					getRowId={(r) => r.id}
					stickyHeader={false}
					variant={variant}
				/>,
			);
			expect(
				container.querySelector(`[data-twft-variant="${variant}"]`),
			).toBeTruthy();
			unmount();
		}

		for (const palette of palettes) {
			const { container, unmount } = render(
				<FlexTable
					columns={COLUMNS.slice(0, 2)}
					data={ORDERS.slice(0, 1)}
					getRowId={(r) => r.id}
					palette={palette}
					shadow="glow"
				/>,
			);
			const root = container.querySelector(`[data-twft-palette="${palette}"]`);
			expect(root).toBeTruthy();
			expect(root?.getAttribute("data-twft-shadow")).toBe("glow");
			expect(root?.className).toContain("twft-shadow-glow");
			unmount();
		}
	});
});
