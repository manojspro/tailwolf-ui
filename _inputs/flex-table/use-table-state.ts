import { useCallback, useMemo, useState } from "react";
import { resolveCellValue } from "./csv.js";
import type {
	FlexTableColumn,
	FlexTableProps,
	FlexTableSortDirection,
	FlexTableSortState,
	FlexTableViewMode,
} from "./types.js";

function compareValues(a: unknown, b: unknown): number {
	if (a === b) return 0;
	if (a === null || a === undefined) return 1;
	if (b === null || b === undefined) return -1;
	if (typeof a === "number" && typeof b === "number") return a - b;
	if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime();
	if (typeof a === "boolean" && typeof b === "boolean") {
		return Number(a) - Number(b);
	}
	return String(a).localeCompare(String(b), undefined, {
		numeric: true,
		sensitivity: "base",
	});
}

export interface TableStateResult<T> {
	readonly effectiveViewMode: FlexTableViewMode;
	readonly setLocalViewMode: (mode: FlexTableViewMode) => void;
	readonly currentSort: FlexTableSortState | null;
	readonly toggleColumnSort: (columnId: string) => void;
	readonly setSortColumn: (columnId: string) => void;
	readonly toggleSortDirection: () => void;
	readonly currentSearch: string;
	readonly setSearchQuery: (query: string) => void;
	readonly currentFilterId: string;
	readonly setFilterId: (id: string) => void;
	readonly hasActiveFilters: boolean;
	readonly clearFilters: () => void;
	readonly filterCounts: ReadonlyMap<string, number>;
	readonly processedRows: readonly T[];
	readonly visibleRows: readonly T[];
	readonly totalCount: number;
	readonly currentPage: number;
	readonly currentPageSize: number;
	readonly totalPages: number;
	readonly startIndex: number;
	readonly endIndex: number;
	readonly setPage: (nextPage: number) => void;
	readonly setPageSize: (nextSize: number) => void;
	readonly selectedIdSet: ReadonlySet<string>;
	readonly selectedRows: readonly T[];
	readonly allPageSelected: boolean;
	readonly somePageSelected: boolean;
	readonly toggleRowSelect: (id: string) => void;
	readonly toggleSelectAllPage: () => void;
	readonly clearSelection: () => void;
	readonly expandedIdSet: ReadonlySet<string>;
	readonly toggleRowExpand: (id: string) => void;
}

export function useTableState<T>(
	props: FlexTableProps<T>,
): TableStateResult<T> {
	const {
		data,
		columns,
		getRowId,
		viewMode = "auto",
		sort,
		defaultSort = null,
		onSortChange,
		manualSorting = false,
		search,
		defaultSearch = "",
		onSearchChange,
		filters,
		activeFilterId,
		defaultFilterId,
		onFilterChange,
		manualFiltering = false,
		selectedIds,
		defaultSelectedIds = [],
		onSelectionChange,
		expandedIds,
		defaultExpandedIds = [],
		onExpandedChange,
		paginate = false,
		pageSize = 10,
		page,
		defaultPage = 1,
		totalItems,
		onPageChange,
		onPageSizeChange,
		manualPagination = false,
	} = props;

	const [localViewMode, setLocalViewMode] = useState<FlexTableViewMode | null>(
		null,
	);
	const effectiveViewMode = localViewMode ?? viewMode;

	const [internalSort, setInternalSort] = useState<FlexTableSortState | null>(
		defaultSort,
	);
	const currentSort = sort !== undefined ? sort : internalSort;

	const [internalSearch, setInternalSearch] = useState(defaultSearch);
	const currentSearch = search !== undefined ? search : internalSearch;

	const firstFilterId = filters?.[0]?.id ?? "";
	const [internalFilterId, setInternalFilterId] = useState(
		defaultFilterId ?? firstFilterId,
	);
	const currentFilterId =
		activeFilterId !== undefined ? activeFilterId : internalFilterId;

	const [internalSelected, setInternalSelected] =
		useState<readonly string[]>(defaultSelectedIds);
	const currentSelectedIds =
		selectedIds !== undefined ? selectedIds : internalSelected;

	const [internalExpanded, setInternalExpanded] =
		useState<readonly string[]>(defaultExpandedIds);
	const currentExpandedIds =
		expandedIds !== undefined ? expandedIds : internalExpanded;

	const [internalPage, setInternalPage] = useState(Math.max(1, defaultPage));
	const rawPage = page !== undefined ? Math.max(1, page) : internalPage;

	const [internalPageSize, setInternalPageSize] = useState(
		Math.max(1, pageSize),
	);
	const currentPageSize = Math.max(
		1,
		onPageSizeChange ? pageSize : internalPageSize,
	);

	const updatePage = useCallback(
		(next: number) => {
			const clamped = Math.max(1, next);
			if (page === undefined) setInternalPage(clamped);
			onPageChange?.(clamped);
		},
		[page, onPageChange],
	);

	const updateSort = useCallback(
		(next: FlexTableSortState | null) => {
			if (sort === undefined) setInternalSort(next);
			onSortChange?.(next);
		},
		[sort, onSortChange],
	);

	const toggleColumnSort = useCallback(
		(columnId: string) => {
			if (!currentSort || currentSort.columnId !== columnId) {
				updateSort({ columnId, direction: "asc" });
				return;
			}
			if (currentSort.direction === "asc") {
				updateSort({ columnId, direction: "desc" });
				return;
			}
			updateSort(null);
		},
		[currentSort, updateSort],
	);

	const setSortColumn = useCallback(
		(columnId: string) => {
			if (!columnId) {
				updateSort(null);
				return;
			}
			const direction: FlexTableSortDirection =
				currentSort?.columnId === columnId ? currentSort.direction : "asc";
			updateSort({ columnId, direction });
		},
		[currentSort, updateSort],
	);

	const toggleSortDirection = useCallback(() => {
		if (!currentSort) return;
		updateSort({
			columnId: currentSort.columnId,
			direction: currentSort.direction === "asc" ? "desc" : "asc",
		});
	}, [currentSort, updateSort]);

	const setSearchQuery = useCallback(
		(query: string) => {
			if (search === undefined) setInternalSearch(query);
			onSearchChange?.(query);
			updatePage(1);
		},
		[search, onSearchChange, updatePage],
	);

	const setFilterId = useCallback(
		(id: string) => {
			if (activeFilterId === undefined) setInternalFilterId(id);
			onFilterChange?.(id);
			updatePage(1);
		},
		[activeFilterId, onFilterChange, updatePage],
	);

	const hasActiveFilters =
		currentSearch.trim().length > 0 ||
		(Boolean(firstFilterId) && currentFilterId !== firstFilterId);

	const clearFilters = useCallback(() => {
		if (search === undefined) setInternalSearch("");
		onSearchChange?.("");
		if (firstFilterId) {
			if (activeFilterId === undefined) setInternalFilterId(firstFilterId);
			onFilterChange?.(firstFilterId);
		}
		updatePage(1);
	}, [
		search,
		onSearchChange,
		firstFilterId,
		activeFilterId,
		onFilterChange,
		updatePage,
	]);

	const filterCounts = useMemo(() => {
		const counts = new Map<string, number>();
		if (!filters) return counts;
		for (const item of filters) {
			if (item.count !== undefined) {
				counts.set(item.id, item.count);
			} else if (item.predicate) {
				let n = 0;
				for (const row of data) {
					if (item.predicate(row)) n += 1;
				}
				counts.set(item.id, n);
			} else {
				counts.set(item.id, data.length);
			}
		}
		return counts;
	}, [filters, data]);

	const processedRows = useMemo(() => {
		let next: readonly T[] = data;

		if (!manualFiltering) {
			const activeFilter = filters?.find((f) => f.id === currentFilterId);
			if (activeFilter?.predicate) {
				next = next.filter(activeFilter.predicate);
			}

			const needle = currentSearch.trim().toLowerCase();
			if (needle.length > 0) {
				const searchCols = columns.filter(
					(col) => col.searchable !== false && col.accessor !== undefined,
				);
				next = next.filter((row) =>
					searchCols.some((col) => {
						const raw = resolveCellValue(row, col.accessor);
						return (
							raw !== null &&
							raw !== undefined &&
							String(raw).toLowerCase().includes(needle)
						);
					}),
				);
			}
		}

		if (!manualSorting && currentSort) {
			const sortCol: FlexTableColumn<T> | undefined = columns.find(
				(col) => col.id === currentSort.columnId,
			);
			if (sortCol) {
				const dir = currentSort.direction === "asc" ? 1 : -1;
				next = [...next].sort((a, b) => {
					const cmp = sortCol.sortFn
						? sortCol.sortFn(a, b)
						: compareValues(
								resolveCellValue(a, sortCol.accessor),
								resolveCellValue(b, sortCol.accessor),
							);
					return cmp * dir;
				});
			}
		}

		return next;
	}, [
		data,
		columns,
		filters,
		currentFilterId,
		currentSearch,
		manualFiltering,
		manualSorting,
		currentSort,
	]);

	const totalCount =
		manualPagination && totalItems !== undefined
			? Math.max(0, totalItems)
			: processedRows.length;

	const totalPages = paginate
		? Math.max(1, Math.ceil(totalCount / currentPageSize))
		: 1;
	const currentPage = Math.min(rawPage, totalPages);

	const visibleRows = useMemo(() => {
		if (!paginate || manualPagination) return processedRows;
		const start = (currentPage - 1) * currentPageSize;
		return processedRows.slice(start, start + currentPageSize);
	}, [paginate, manualPagination, processedRows, currentPage, currentPageSize]);

	const startIndex =
		totalCount === 0 ? 0 : (currentPage - 1) * currentPageSize + 1;
	const endIndex = paginate
		? Math.min(totalCount, currentPage * currentPageSize)
		: totalCount;

	const setPageSize = useCallback(
		(nextSize: number) => {
			const safe = Math.max(1, nextSize);
			setInternalPageSize(safe);
			onPageSizeChange?.(safe);
			updatePage(1);
		},
		[onPageSizeChange, updatePage],
	);

	const selectedIdSet = useMemo(
		() => new Set(currentSelectedIds),
		[currentSelectedIds],
	);

	const idToRowMap = useMemo(() => {
		const map = new Map<string, T>();
		for (let i = 0; i < data.length; i += 1) {
			const row = data[i];
			if (row !== undefined) {
				map.set(getRowId(row, i), row);
			}
		}
		return map;
	}, [data, getRowId]);

	const selectedRows = useMemo(() => {
		const list: T[] = [];
		for (const id of currentSelectedIds) {
			const row = idToRowMap.get(id);
			if (row !== undefined) list.push(row);
		}
		return list;
	}, [currentSelectedIds, idToRowMap]);

	const updateSelection = useCallback(
		(nextIds: readonly string[]) => {
			if (selectedIds === undefined) setInternalSelected(nextIds);
			if (onSelectionChange) {
				const rows: T[] = [];
				for (const id of nextIds) {
					const row = idToRowMap.get(id);
					if (row !== undefined) rows.push(row);
				}
				onSelectionChange(nextIds, rows);
			}
		},
		[selectedIds, onSelectionChange, idToRowMap],
	);

	const toggleRowSelect = useCallback(
		(id: string) => {
			if (selectedIdSet.has(id)) {
				updateSelection(currentSelectedIds.filter((x) => x !== id));
			} else {
				updateSelection([...currentSelectedIds, id]);
			}
		},
		[selectedIdSet, currentSelectedIds, updateSelection],
	);

	const visibleRowIds = useMemo(
		() => visibleRows.map((row, idx) => getRowId(row, idx)),
		[visibleRows, getRowId],
	);

	const selectedOnPageCount = useMemo(() => {
		let count = 0;
		for (const id of visibleRowIds) {
			if (selectedIdSet.has(id)) count += 1;
		}
		return count;
	}, [visibleRowIds, selectedIdSet]);

	const allPageSelected =
		visibleRowIds.length > 0 && selectedOnPageCount === visibleRowIds.length;
	const somePageSelected =
		selectedOnPageCount > 0 && selectedOnPageCount < visibleRowIds.length;

	const toggleSelectAllPage = useCallback(() => {
		if (allPageSelected) {
			const pageSet = new Set(visibleRowIds);
			updateSelection(currentSelectedIds.filter((id) => !pageSet.has(id)));
		} else {
			const merged = new Set(currentSelectedIds);
			for (const id of visibleRowIds) merged.add(id);
			updateSelection([...merged]);
		}
	}, [allPageSelected, visibleRowIds, currentSelectedIds, updateSelection]);

	const clearSelection = useCallback(() => {
		updateSelection([]);
	}, [updateSelection]);

	const expandedIdSet = useMemo(
		() => new Set(currentExpandedIds),
		[currentExpandedIds],
	);

	const toggleRowExpand = useCallback(
		(id: string) => {
			const next = expandedIdSet.has(id)
				? currentExpandedIds.filter((x) => x !== id)
				: [...currentExpandedIds, id];
			if (expandedIds === undefined) setInternalExpanded(next);
			onExpandedChange?.(next);
		},
		[expandedIdSet, currentExpandedIds, expandedIds, onExpandedChange],
	);

	return {
		effectiveViewMode,
		setLocalViewMode,
		currentSort,
		toggleColumnSort,
		setSortColumn,
		toggleSortDirection,
		currentSearch,
		setSearchQuery,
		currentFilterId,
		setFilterId,
		hasActiveFilters,
		clearFilters,
		filterCounts,
		processedRows,
		visibleRows,
		totalCount,
		currentPage,
		currentPageSize,
		totalPages,
		startIndex,
		endIndex,
		setPage: updatePage,
		setPageSize,
		selectedIdSet,
		selectedRows,
		allPageSelected,
		somePageSelected,
		toggleRowSelect,
		toggleSelectAllPage,
		clearSelection,
		expandedIdSet,
		toggleRowExpand,
	};
}
