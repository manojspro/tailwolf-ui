import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { FlexTable, type FlexTableColumn } from "../src/index.js";

interface Item {
	readonly id: string;
	readonly name: string;
	readonly price: number;
}

const COLS: readonly FlexTableColumn<Item>[] = [
	{
		id: "name",
		header: "Name",
		accessor: "name",
		sortable: true,
		mobilePriority: "primary",
	},
	{ id: "price", header: "Price", accessor: "price", align: "right" },
];

describe("@tailwolf-ui/flex-table SSR safety", () => {
	it("renders deterministic HTML via react-dom/server renderToString with zero window reads", () => {
		const html = renderToString(
			<FlexTable
				caption="SSR Products"
				columns={COLS}
				data={[{ id: "1", name: "TailWolf Pro", price: 29 }]}
				enableCsvExport
				getRowId={(r) => r.id}
				maxHeight="320px"
				paginate
				palette="saffron"
				searchable
				selectable
				shadow="glow"
				showViewToggle
				variant="glass"
			/>,
		);

		expect(html).toContain("<section");
		expect(html).toContain("<table");
		expect(html).toContain("TailWolf Pro");
		expect(html).toContain("@container (max-width:679.98px)");
		expect(html).toContain('data-twft-palette="saffron"');
		expect(html).toContain('data-twft-shadow="glow"');
		expect(html).toContain("Export CSV");
	});
});
