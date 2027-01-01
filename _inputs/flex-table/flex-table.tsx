import {
	type CSSProperties,
	Fragment,
	type KeyboardEvent,
	type MouseEvent,
	type ReactNode,
	useId,
} from "react";
import { exportToCsv, resolveCellValue, resolveColumnLabel } from "./csv.js";
import {
	CardsViewIcon,
	ChevronIcon,
	ClearIcon,
	DownloadIcon,
	SearchIcon,
	SortIcon,
	TableViewIcon,
} from "./icons.js";
import {
	ALIGN_CLASS,
	cn,
	FLEX_TABLE_PALETTES,
	FLEX_TABLE_SHADOWS,
	FLEX_TABLE_VARIANTS,
} from "./palettes.js";
import { FlexTableStyles } from "./styles.js";
import type { FlexTableColumn, FlexTableProps } from "./types.js";
import { useTableState } from "./use-table-state.js";

function renderCellContent<T>(
	column: FlexTableColumn<T>,
	row: T,
	index: number,
): ReactNode {
	if (column.cell) return column.cell(row, index);
	const raw = resolveCellValue(row, column.accessor);
	if (raw === null || raw === undefined) return "—";
	return String(raw);
}

function isInteractiveTarget(target: EventTarget | null): boolean {
	if (!(target instanceof Element)) return false;
	return target.closest("button,a,input,select,textarea,label") !== null;
}

/**
 * `<FlexTable<T> />` — Lightweight, zero-bloat responsive React + Tailwind data table
 * that auto-morphs into clean mobile cards via pure CSS Container Queries.
 */
export function FlexTable<T>(props: FlexTableProps<T>) {
	const {
		data,
		columns,
		getRowId,
		caption = "Data table",
		variant = "minimal",
		palette = "cyan",
		shadow,
		viewMode: _viewMode,
		cardBreakpointPx = 680,
		showViewToggle = false,
		stickyHeader = true,
		maxHeight,
		sort: _sort,
		defaultSort: _defaultSort,
		onSortChange: _onSortChange,
		manualSorting: _manualSorting,
		searchable = false,
		search: _search,
		defaultSearch: _defaultSearch,
		onSearchChange: _onSearchChange,
		searchPlaceholder = "Search...",
		filters,
		activeFilterId: _activeFilterId,
		defaultFilterId: _defaultFilterId,
		onFilterChange: _onFilterChange,
		manualFiltering: _manualFiltering,
		selectable = false,
		selectedIds: _selectedIds,
		defaultSelectedIds: _defaultSelectedIds,
		onSelectionChange: _onSelectionChange,
		renderBulkActions,
		renderExpandedRow,
		expandedIds: _expandedIds,
		defaultExpandedIds: _defaultExpandedIds,
		onExpandedChange: _onExpandedChange,
		paginate = false,
		pageSize: _pageSize,
		pageSizeOptions,
		page: _page,
		defaultPage: _defaultPage,
		totalItems: _totalItems,
		onPageChange: _onPageChange,
		onPageSizeChange: _onPageSizeChange,
		manualPagination: _manualPagination,
		loading = false,
		skeletonRows = 5,
		emptyState,
		noResultsState,
		enableCsvExport = false,
		csvFilename = "export.csv",
		csvExportLabel = "Export CSV",
		onRowClick,
		toolbarActions,
		className,
		classNames,
		style,
		...rest
	} = props;

	const state = useTableState(props);
	const mobileSortId = useId();
	const pageSizeSelectId = useId();

	const vStyles = FLEX_TABLE_VARIANTS[variant];
	const colors = FLEX_TABLE_PALETTES[palette];
	const resolvedShadow = shadow ?? vStyles.defaultShadow;
	const safeBp = Math.max(240, Math.min(2000, Math.round(cardBreakpointPx)));

	const sortableColumns = columns.filter((col) => col.sortable);
	const primaryColumns = columns.filter(
		(col) => col.mobilePriority === "primary",
	);
	const effectivePrimary =
		primaryColumns.length > 0 ? primaryColumns : columns.slice(0, 1);
	const primaryIdSet = new Set(effectivePrimary.map((col) => col.id));
	const secondaryColumns = columns.filter(
		(col) => col.mobilePriority !== "hidden" && !primaryIdSet.has(col.id),
	);

	const showTable = state.effectiveViewMode !== "cards";
	const showCards = state.effectiveViewMode !== "table";
	const hasToolbar =
		searchable ||
		Boolean(filters && filters.length > 0) ||
		enableCsvExport ||
		showViewToggle ||
		Boolean(toolbarActions);

	const totalColSpan =
		columns.length + (selectable ? 1 : 0) + (renderExpandedRow ? 1 : 0);

	const rootStyle: CSSProperties = {
		containerType: "inline-size",
		...({
			"--twft-p": colors.primary,
			"--twft-s": colors.secondary,
			"--twft-a": colors.accent,
			"--twft-tint": `${colors.primary}1a`,
			"--twft-ring": `${colors.primary}4d`,
			"--twft-glow": `${colors.primary}44`,
		} as CSSProperties),
		...style,
	};

	const scrollStyle: CSSProperties | undefined =
		maxHeight !== undefined
			? {
					maxHeight:
						typeof maxHeight === "number" ? `${maxHeight}px` : maxHeight,
				}
			: undefined;

	const handleRowClick = (e: MouseEvent, row: T) => {
		if (!onRowClick || isInteractiveTarget(e.target)) return;
		onRowClick(row);
	};

	const handleRowKeyDown = (e: KeyboardEvent, row: T) => {
		if (!onRowClick || isInteractiveTarget(e.target)) return;
		if (e.key === "Enter" || e.key === " ") {
			e.preventDefault();
			onRowClick(row);
		}
	};

	const handleCsvClick = () => {
		const exportRows =
			state.selectedRows.length > 0 ? state.selectedRows : state.processedRows;
		exportToCsv(exportRows, columns, { filename: csvFilename });
	};

	const renderEmpty = () => {
		const isFilteredEmpty = data.length > 0 && state.hasActiveFilters;
		if (isFilteredEmpty) {
			if (noResultsState) return noResultsState;
			return (
				<div className="flex flex-col items-center justify-center gap-2 px-4 py-10 text-center">
					<p className="text-sm font-medium text-slate-700 dark:text-slate-200">
						No matching rows found
					</p>
					<p className="text-xs text-slate-500 dark:text-slate-400">
						Try adjusting your search or filter selection.
					</p>
					<button
						className="twft-focus mt-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-white/15 dark:text-slate-200 dark:hover:bg-white/10"
						onClick={state.clearFilters}
						type="button"
					>
						Clear filters
					</button>
				</div>
			);
		}
		if (emptyState) return emptyState;
		return (
			<div className="px-4 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
				No data available
			</div>
		);
	};

	const skeletonList = Array.from(
		{ length: Math.max(1, skeletonRows) },
		(_, idx) => idx,
	);

	return (
		<section
			{...rest}
			aria-busy={loading || undefined}
			aria-label={caption}
			className={cn(
				"relative w-full overflow-hidden rounded-xl transition-shadow",
				vStyles.root,
				FLEX_TABLE_SHADOWS[resolvedShadow],
				className,
				classNames?.root,
			)}
			data-twft-bp={safeBp}
			data-twft-mode={state.effectiveViewMode}
			data-twft-palette={palette}
			data-twft-root=""
			data-twft-shadow={resolvedShadow}
			data-twft-variant={variant}
			style={rootStyle}
		>
			<FlexTableStyles breakpointPx={safeBp} />

			{hasToolbar && (
				<div
					className={cn(
						"flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-200/80 px-3.5 py-3 dark:border-white/10",
						classNames?.toolbar,
					)}
				>
					<div className="flex flex-1 flex-wrap items-center gap-2">
						{searchable && (
							<div className="relative min-w-[180px] flex-1 sm:max-w-xs">
								<SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-slate-400" />
								<input
									aria-label={searchPlaceholder}
									className="twft-focus w-full rounded-lg border border-slate-200/90 bg-white/80 py-1.5 pr-8 pl-8 text-xs text-slate-900 placeholder:text-slate-400 dark:border-white/12 dark:bg-slate-900/70 dark:text-slate-100"
									onChange={(e) => state.setSearchQuery(e.target.value)}
									placeholder={searchPlaceholder}
									type="search"
									value={state.currentSearch}
								/>
								{state.currentSearch.length > 0 && (
									<button
										aria-label="Clear search"
										className="twft-focus absolute top-1/2 right-2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
										onClick={() => state.setSearchQuery("")}
										type="button"
									>
										<ClearIcon />
									</button>
								)}
							</div>
						)}

						{filters && filters.length > 0 && (
							<fieldset
								aria-label="Quick filters"
								className="m-0 flex flex-wrap items-center gap-1.5 border-0 p-0"
							>
								{filters.map((item) => {
									const active = state.currentFilterId === item.id;
									const count = state.filterCounts.get(item.id);
									return (
										<button
											aria-pressed={active}
											className={cn(
												"twft-focus inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors",
												active
													? "twft-pill-active"
													: "border-slate-200/90 text-slate-600 hover:bg-slate-100/80 dark:border-white/12 dark:text-slate-300 dark:hover:bg-white/[0.06]",
											)}
											key={item.id}
											onClick={() => state.setFilterId(item.id)}
											type="button"
										>
											<span>{item.label}</span>
											{count !== undefined && (
												<span className="tabular-nums opacity-75">{count}</span>
											)}
										</button>
									);
								})}
							</fieldset>
						)}
					</div>

					<div className="flex flex-wrap items-center gap-2">
						{showViewToggle && (
							<fieldset
								aria-label="Switch table layout"
								className="m-0 inline-flex rounded-lg border border-slate-200/90 p-0.5 dark:border-white/12"
							>
								<button
									aria-label="Table view"
									aria-pressed={state.effectiveViewMode === "table"}
									className={cn(
										"twft-focus inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium",
										state.effectiveViewMode === "table"
											? "twft-pill-active"
											: "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100",
									)}
									onClick={() => state.setLocalViewMode("table")}
									type="button"
								>
									<TableViewIcon />
								</button>
								<button
									aria-label="Cards view"
									aria-pressed={state.effectiveViewMode === "cards"}
									className={cn(
										"twft-focus inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium",
										state.effectiveViewMode === "cards"
											? "twft-pill-active"
											: "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100",
									)}
									onClick={() => state.setLocalViewMode("cards")}
									type="button"
								>
									<CardsViewIcon />
								</button>
							</fieldset>
						)}

						{enableCsvExport && (
							<button
								className="twft-focus inline-flex items-center gap-1.5 rounded-lg border border-slate-200/90 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100/80 disabled:opacity-40 dark:border-white/12 dark:text-slate-200 dark:hover:bg-white/[0.06]"
								disabled={loading || state.processedRows.length === 0}
								onClick={handleCsvClick}
								type="button"
							>
								<DownloadIcon />
								<span>
									{state.selectedRows.length > 0
										? `${csvExportLabel} (${state.selectedRows.length})`
										: csvExportLabel}
								</span>
							</button>
						)}

						{toolbarActions}
					</div>
				</div>
			)}

			{selectable && state.selectedRows.length > 0 && (
				<div
					aria-live="polite"
					className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 px-3.5 py-2 text-xs dark:border-white/10"
					style={{ backgroundColor: "var(--twft-tint)" }}
				>
					<span className="font-medium tabular-nums">
						<span className="twft-accent">{state.selectedRows.length}</span>{" "}
						selected
					</span>
					<div className="flex flex-wrap items-center gap-2">
						{renderBulkActions?.(state.selectedRows, state.clearSelection)}
						<button
							className="twft-focus rounded-md px-2 py-1 text-xs font-medium text-slate-600 underline-offset-2 hover:underline dark:text-slate-300"
							onClick={state.clearSelection}
							type="button"
						>
							Clear
						</button>
					</div>
				</div>
			)}

			{showTable && (
				<div
					className="w-full overflow-x-auto"
					data-twft-view="table"
					style={scrollStyle}
				>
					<table
						className={cn(
							"w-full border-collapse text-left",
							classNames?.table,
						)}
					>
						<caption className="sr-only">{caption}</caption>
						<thead
							className={cn(
								stickyHeader && "sticky top-0 z-10",
								vStyles.header,
								classNames?.header,
							)}
						>
							<tr>
								{selectable && (
									<th className="w-10 px-3 py-2.5" scope="col">
										<input
											aria-label="Select all rows on page"
											checked={state.allPageSelected}
											className="twft-check twft-focus h-4 w-4 cursor-pointer rounded"
											onChange={state.toggleSelectAllPage}
											ref={(el) => {
												if (el) el.indeterminate = state.somePageSelected;
											}}
											type="checkbox"
										/>
									</th>
								)}
								{renderExpandedRow && (
									<th className="w-9 px-2 py-2.5" scope="col">
										<span className="sr-only">Expand row</span>
									</th>
								)}
								{columns.map((col) => {
									const isSorted = state.currentSort?.columnId === col.id;
									const ariaSort = col.sortable
										? isSorted
											? state.currentSort?.direction === "asc"
												? "ascending"
												: "descending"
											: "none"
										: undefined;
									const align = ALIGN_CLASS[col.align ?? "left"];

									return (
										<th
											aria-sort={ariaSort}
											className={cn(
												"whitespace-nowrap px-4 py-2.5 text-xs font-semibold tracking-wide uppercase",
												align,
												col.headerClassName,
											)}
											key={col.id}
											scope="col"
										>
											{col.sortable ? (
												<button
													className={cn(
														"twft-focus inline-flex items-center gap-1 rounded font-semibold uppercase hover:opacity-80",
														col.align === "right" && "flex-row-reverse",
														isSorted && "twft-accent",
													)}
													onClick={() => state.toggleColumnSort(col.id)}
													type="button"
												>
													<span>{col.header}</span>
													<SortIcon
														direction={
															isSorted
																? (state.currentSort?.direction ?? null)
																: null
														}
													/>
												</button>
											) : (
												col.header
											)}
										</th>
									);
								})}
							</tr>
						</thead>
						<tbody>
							{loading ? (
								skeletonList.map((rowIdx) => (
									<tr className={vStyles.row} key={`sk-row-${rowIdx}`}>
										{selectable && (
											<td className="px-3 py-3">
												<div className="twft-shimmer h-4 w-4 rounded bg-slate-200 dark:bg-white/10" />
											</td>
										)}
										{renderExpandedRow && (
											<td className="px-2 py-3">
												<div className="twft-shimmer h-4 w-4 rounded bg-slate-200 dark:bg-white/10" />
											</td>
										)}
										{columns.map((col) => (
											<td
												className={cn(vStyles.cell, classNames?.cell)}
												key={`sk-${rowIdx}-${col.id}`}
											>
												<div className="twft-shimmer h-4 w-3/4 rounded bg-slate-200 dark:bg-white/10" />
											</td>
										))}
									</tr>
								))
							) : state.visibleRows.length === 0 ? (
								<tr>
									<td colSpan={totalColSpan}>{renderEmpty()}</td>
								</tr>
							) : (
								state.visibleRows.map((row, idx) => {
									const rowId = getRowId(row, idx);
									const isSelected = state.selectedIdSet.has(rowId);
									const isExpanded = state.expandedIdSet.has(rowId);

									return (
										<Fragment key={rowId}>
											<tr
												className={cn(
													"transition-colors",
													vStyles.row,
													onRowClick && "cursor-pointer",
													classNames?.row,
												)}
												data-twft-selected={isSelected || undefined}
												onClick={(e) => handleRowClick(e, row)}
												onKeyDown={(e) => handleRowKeyDown(e, row)}
												tabIndex={onRowClick ? 0 : undefined}
											>
												{selectable && (
													<td className="px-3 py-2.5">
														<input
															aria-label={`Select row ${rowId}`}
															checked={isSelected}
															className="twft-check twft-focus h-4 w-4 cursor-pointer rounded"
															onChange={() => state.toggleRowSelect(rowId)}
															type="checkbox"
														/>
													</td>
												)}
												{renderExpandedRow && (
													<td className="px-2 py-2.5">
														<button
															aria-expanded={isExpanded}
															aria-label={
																isExpanded
																	? `Collapse details for ${rowId}`
																	: `Expand details for ${rowId}`
															}
															className="twft-focus inline-flex h-6 w-6 items-center justify-center rounded-md text-slate-500 hover:bg-slate-200/70 dark:text-slate-400 dark:hover:bg-white/10"
															onClick={() => state.toggleRowExpand(rowId)}
															type="button"
														>
															<ChevronIcon expanded={isExpanded} />
														</button>
													</td>
												)}
												{columns.map((col) => (
													<td
														className={cn(
															vStyles.cell,
															ALIGN_CLASS[col.align ?? "left"],
															classNames?.cell,
															col.cellClassName,
														)}
														key={col.id}
													>
														{renderCellContent(col, row, idx)}
													</td>
												))}
											</tr>
											{renderExpandedRow && isExpanded && (
												<tr className="border-b border-slate-200/70 bg-slate-50/70 dark:border-white/10 dark:bg-white/[0.02]">
													<td
														className="px-4 py-3 text-sm"
														colSpan={totalColSpan}
													>
														{renderExpandedRow(row)}
													</td>
												</tr>
											)}
										</Fragment>
									);
								})
							)}
						</tbody>
					</table>
				</div>
			)}

			{showCards && (
				<div className="p-3" data-twft-view="cards">
					{(sortableColumns.length > 0 || selectable) && (
						<div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200/80 bg-slate-50/80 px-3 py-2 text-xs dark:border-white/10 dark:bg-white/[0.03]">
							{selectable ? (
								<label className="inline-flex cursor-pointer items-center gap-2 font-medium text-slate-700 dark:text-slate-200">
									<input
										checked={state.allPageSelected}
										className="twft-check twft-focus h-4 w-4 rounded"
										onChange={state.toggleSelectAllPage}
										ref={(el) => {
											if (el) el.indeterminate = state.somePageSelected;
										}}
										type="checkbox"
									/>
									<span>Select all</span>
								</label>
							) : (
								<span />
							)}

							{sortableColumns.length > 0 && (
								<div className="flex items-center gap-1.5">
									<label
										className="text-slate-500 dark:text-slate-400"
										htmlFor={mobileSortId}
									>
										Sort by:
									</label>
									<select
										className="twft-focus rounded-md border border-slate-200/90 bg-white px-2 py-1 text-xs font-medium text-slate-800 dark:border-white/12 dark:bg-slate-900 dark:text-slate-100"
										id={mobileSortId}
										onChange={(e) => state.setSortColumn(e.target.value)}
										value={state.currentSort?.columnId ?? ""}
									>
										<option value="">Default</option>
										{sortableColumns.map((col) => (
											<option key={col.id} value={col.id}>
												{resolveColumnLabel(col)}
											</option>
										))}
									</select>
									{state.currentSort && (
										<button
											aria-label={`Toggle sort direction (${state.currentSort.direction})`}
											className="twft-focus twft-accent inline-flex items-center justify-center rounded-md border border-slate-200/90 bg-white px-2 py-1 text-xs font-semibold dark:border-white/12 dark:bg-slate-900"
											onClick={state.toggleSortDirection}
											type="button"
										>
											{state.currentSort.direction === "asc" ? "↑" : "↓"}
										</button>
									)}
								</div>
							)}
						</div>
					)}

					{loading ? (
						<ul className="m-0 list-none space-y-2.5 p-0">
							{skeletonList.map((idx) => (
								<li key={`sk-card-${idx}`}>
									<div className={cn("rounded-xl p-3.5", vStyles.card)}>
										<div className="twft-shimmer mb-3 h-4 w-2/5 rounded bg-slate-200 dark:bg-white/10" />
										<div className="space-y-2">
											<div className="twft-shimmer h-3 w-full rounded bg-slate-200 dark:bg-white/10" />
											<div className="twft-shimmer h-3 w-4/5 rounded bg-slate-200 dark:bg-white/10" />
										</div>
									</div>
								</li>
							))}
						</ul>
					) : state.visibleRows.length === 0 ? (
						renderEmpty()
					) : (
						<ul className="m-0 list-none space-y-2.5 p-0">
							{state.visibleRows.map((row, idx) => {
								const rowId = getRowId(row, idx);
								const isSelected = state.selectedIdSet.has(rowId);
								const isExpanded = state.expandedIdSet.has(rowId);

								return (
									<li key={rowId}>
										<article
											className={cn(
												"rounded-xl p-3.5 transition-colors",
												vStyles.card,
												onRowClick && "cursor-pointer",
												classNames?.card,
											)}
											data-twft-selected={isSelected || undefined}
											onClick={(e) => handleRowClick(e, row)}
											onKeyDown={(e) => handleRowKeyDown(e, row)}
											tabIndex={onRowClick ? 0 : undefined}
										>
											<div className="flex items-start justify-between gap-2">
												<div className="flex min-w-0 flex-1 items-start gap-2.5">
													{selectable && (
														<input
															aria-label={`Select card ${rowId}`}
															checked={isSelected}
															className="twft-check twft-focus mt-0.5 h-4 w-4 cursor-pointer rounded"
															onChange={() => state.toggleRowSelect(rowId)}
															type="checkbox"
														/>
													)}
													<div className="min-w-0 flex-1 space-y-0.5">
														{effectivePrimary.map((col, pIdx) => (
															<div
																className={cn(
																	pIdx === 0
																		? "text-sm font-semibold"
																		: "text-xs text-slate-500 dark:text-slate-400",
																	col.align === "right" && "tabular-nums",
																	col.cellClassName,
																)}
																key={col.id}
															>
																{renderCellContent(col, row, idx)}
															</div>
														))}
													</div>
												</div>

												{renderExpandedRow && (
													<button
														aria-expanded={isExpanded}
														aria-label={
															isExpanded
																? `Collapse card details for ${rowId}`
																: `Expand card details for ${rowId}`
														}
														className="twft-focus inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-500 hover:bg-slate-200/70 dark:text-slate-400 dark:hover:bg-white/10"
														onClick={() => state.toggleRowExpand(rowId)}
														type="button"
													>
														<ChevronIcon expanded={isExpanded} />
													</button>
												)}
											</div>

											{secondaryColumns.length > 0 && (
												<dl className="mt-3 grid grid-cols-1 gap-1.5 border-t border-slate-200/70 pt-2.5 text-xs dark:border-white/10">
													{secondaryColumns.map((col) => (
														<div
															className="flex items-center justify-between gap-3"
															key={col.id}
														>
															<dt className="shrink-0 text-slate-500 dark:text-slate-400">
																{resolveColumnLabel(col)}
															</dt>
															<dd
																className={cn(
																	"truncate font-medium",
																	col.align === "right" && "tabular-nums",
																	col.cellClassName,
																)}
															>
																{renderCellContent(col, row, idx)}
															</dd>
														</div>
													))}
												</dl>
											)}

											{renderExpandedRow && isExpanded && (
												<div className="mt-3 border-t border-slate-200/70 pt-2.5 text-xs dark:border-white/10">
													{renderExpandedRow(row)}
												</div>
											)}
										</article>
									</li>
								);
							})}
						</ul>
					)}
				</div>
			)}

			{paginate && (
				<div
					className={cn(
						"flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 px-3.5 py-2.5 text-xs text-slate-600 dark:border-white/10 dark:text-slate-300",
						classNames?.pagination,
					)}
				>
					<span className="tabular-nums">
						Showing {state.startIndex}–{state.endIndex} of {state.totalCount}
					</span>

					<div className="flex flex-wrap items-center gap-2">
						{pageSizeOptions && pageSizeOptions.length > 0 && (
							<div className="flex items-center gap-1.5">
								<label
									className="text-slate-500 dark:text-slate-400"
									htmlFor={pageSizeSelectId}
								>
									Rows:
								</label>
								<select
									className="twft-focus rounded-md border border-slate-200/90 bg-white px-2 py-1 text-xs font-medium text-slate-800 dark:border-white/12 dark:bg-slate-900 dark:text-slate-100"
									id={pageSizeSelectId}
									onChange={(e) => state.setPageSize(Number(e.target.value))}
									value={state.currentPageSize}
								>
									{pageSizeOptions.map((opt) => (
										<option key={opt} value={opt}>
											{opt}
										</option>
									))}
								</select>
							</div>
						)}

						<div className="flex items-center gap-1.5">
							<button
								className="twft-focus rounded-md border border-slate-200/90 px-2.5 py-1 font-medium hover:bg-slate-100/80 disabled:opacity-40 dark:border-white/12 dark:hover:bg-white/[0.06]"
								disabled={state.currentPage <= 1}
								onClick={() => state.setPage(state.currentPage - 1)}
								type="button"
							>
								Previous
							</button>
							<span className="px-1.5 tabular-nums">
								Page {state.currentPage} / {state.totalPages}
							</span>
							<button
								className="twft-focus rounded-md border border-slate-200/90 px-2.5 py-1 font-medium hover:bg-slate-100/80 disabled:opacity-40 dark:border-white/12 dark:hover:bg-white/[0.06]"
								disabled={state.currentPage >= state.totalPages}
								onClick={() => state.setPage(state.currentPage + 1)}
								type="button"
							>
								Next
							</button>
						</div>
					</div>
				</div>
			)}
		</section>
	);
}
