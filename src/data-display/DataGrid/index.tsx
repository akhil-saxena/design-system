/**
 * # Usage Audit - DataGrid (DS-62)
 *
 * Composed component built on Table.* + three table hooks. Provides a
 * higher-level columns/rows API with per-column render overrides, a
 * bulk-action bar, and footer pagination.
 *
 * <DataGrid
 *   columns={cols}
 *   rows={rows}
 *   ariaLabel="Photos"
 *   density="cozy"
 *   selectable={false}
 *   pagination={false}
 *   onSelectionChange={(ids) => setSelected(ids)}
 * />
 *
 * Important: <Pagination> is rendered as a SIBLING of the inner Table.Root,
 * NOT inside it. <nav> inside <table> is invalid HTML.
 *
 * ## Cells
 *
 * A cell value may be a string, a number, null/undefined, or a React element.
 * Anything that is not a valid element is coerced with String(v ?? ""), which
 * is what every cell used to get unconditionally — so a <Badge> could not be
 * put in a row at all.
 *
 * For anything richer, give the column a `render`:
 *
 *   { key: "state", label: "State", width: 110, render: (v) => <Chip>{v}</Chip> }
 *
 * ## Presets, and why they are opt-in
 *
 * This component used to switch on the column KEY: a column named exactly
 * `status` was routed through a job-application badge lookup, and one named
 * exactly `priority` through a red/amber/green dot. That is action-at-a-
 * distance on a string — a consumer's `status` column silently became a
 * job-domain badge, and every value outside the four job states collapsed to
 * tone="neutral" (G-5). The two mappings are kept, as presets a column points
 * at deliberately:
 *
 *   { key: "status",   …, render: dataGridPresets.statusBadge }
 *   { key: "priority", …, render: dataGridPresets.priorityDot }
 *
 * They are ordinary `render` functions, so they work under any column key, and
 * a column that does not ask for one renders its value as text.
 *
 *   statusBadge: applied → tone="upcoming" "Applied", interviewing → "done"
 *     "Interview", offer → "passed" "Offer", rejected → "pending" "Rejected";
 *     anything else → tone="neutral" with the raw value as the label.
 *   priorityDot: high → var(--red-vivid), medium → var(--amber-vivid),
 *     low → var(--green-vivid); anything else → var(--ink-4).
 */

import type React from "react";
import {
	type KeyboardEvent as ReactKeyboardEvent,
	forwardRef,
	isValidElement,
	useCallback,
} from "react";
import { useResizableColumns } from "../../hooks/useResizableColumns";
import { useSortableTable } from "../../hooks/useSortableTable";
import { useTableSelection } from "../../hooks/useTableSelection";
import { Badge, type BadgeTone } from "../../inputs/Badge";
import { Button } from "../../inputs/Button";
import { Pagination } from "../Pagination";
import { Table, type TableRootProps } from "../Table";

// ── className helper ──────────────────────────────────────────────────────────

/** Compose a base BEM class with an optional extra className from props. */
function cls(base: string, extra?: string): string {
	return extra ? `${base} ${extra}` : base;
}

// ── Types ─────────────────────────────────────────────────────────────────────

/**
 * Row-height density, derived from `Table.Root`'s own union rather than
 * restated, because DataGrid only forwards it. Restating would let the two
 * drift, and a value DataGrid accepted that Table did not would render a
 * `data-density` with no rule behind it.
 *
 * `cozy` 32px · `comfortable` 40px · `spacious` 48px, per table.css.
 */
export type DataGridDensity = NonNullable<TableRootProps["density"]>;

export interface DataGridColumn {
	key: string;
	label: string;
	width: number;
	sortable?: boolean;
	align?: "left" | "right";
	/**
	 * Render this column's cell. Receives the raw `row[key]` value and the whole
	 * row, and may return any ReactNode.
	 *
	 * Without it, the value renders as itself when it is a valid React element
	 * and as `String(value ?? "")` otherwise. `dataGridPresets` holds the two
	 * mappings this component used to apply automatically by column key.
	 */
	render?: (value: unknown, row: DataGridRow) => React.ReactNode;
	/**
	 * The value to sort this column by, when the cell's own value does not order
	 * correctly: a formatted date or amount, or a React element.
	 */
	sortValue?: (row: DataGridRow) => string | number;
}

export type DataGridRow = Record<string, unknown> & { id: string | number };

export interface DataGridProps extends React.HTMLAttributes<HTMLDivElement> {
	columns: DataGridColumn[];
	rows: DataGridRow[];
	/**
	 * Row-height density, forwarded to the inner table.
	 *
	 * This was hardcoded to `"comfortable"`, and it is worth saying what that
	 * cost: `table.css` styles rows through
	 * `.ds-atom-table[data-density="comfortable"] .ds-atom-table-row`, which is
	 * specificity **(0,3,0)**. A consumer writing
	 * `.my-grid .ds-atom-table-row { height: 32px }` is at (0,2,0) and loses, so
	 * the row height was not merely inconvenient to change — it was unreachable.
	 *
	 * Note the height is a **minimum** on a `<tr>`: the row cannot shrink below
	 * its tallest cell's content, and the selection column's 22px checkbox label
	 * is usually what sets that floor. `selectable={false}` is the other half of
	 * reaching a 32px row.
	 *
	 * @default "comfortable"
	 */
	density?: DataGridDensity;
	/**
	 * Render the select-all header cell and a per-row checkbox.
	 *
	 * `true` preserves the original behaviour, in which the column was
	 * unconditional — `onSelectionChange` was optional but the column was not,
	 * so every grid paid for selection whether or not it used it.
	 *
	 * With `false` there is nothing to select: no checkboxes, no bulk-action
	 * bar, `onSelectionChange` is never called, and Space is left to the page.
	 *
	 * @default true
	 */
	selectable?: boolean;
	/**
	 * Accessible name for the grid.
	 *
	 * There is deliberately **no** fallback to `"Job applications"`, which is
	 * what this was hardcoded to — every grid in every product built on this
	 * library announced itself as a job-application table (F-13-1). The default
	 * is generic instead of absent because a `role="grid"` with no name at all
	 * is worse: pass a real one whenever the page has more than one grid.
	 *
	 * @default "Data grid"
	 */
	ariaLabel?: string;
	/**
	 * Render the footer pager.
	 *
	 * Independent of `page` / `totalPages` / `onPageChange` on purpose: a
	 * consumer may own its own pager and still want the callbacks wired. The
	 * footer's row count is unaffected either way.
	 *
	 * @default true
	 */
	pagination?: boolean;
	/** Current page (1-based). Optional — defaults to 1 when pagination not used. */
	page?: number;
	/** Total page count. Optional — defaults to 1. */
	totalPages?: number;
	/** Page-change callback wired to <Pagination>. */
	onPageChange?: (page: number) => void;
	/** Fires whenever the selected row IDs change. Never fires while `selectable` is false. */
	onSelectionChange?: (ids: Array<string | number>) => void;
	/**
	 * Show a loading row instead of the body while rows are being fetched. An
	 * empty grid and a grid that has not loaded look identical otherwise, so the
	 * user cannot tell "no matches" from "not yet".
	 */
	loading?: boolean;
	/** Text shown while `loading`. @default "Loading…" */
	loadingText?: string;
	/** Shown in place of the body when there are no rows. @default "No rows" */
	emptyText?: React.ReactNode;
	/**
	 * Buttons for the bar that appears while rows are selected. Receives the
	 * selected ids and a function that clears the selection. Without it the bar
	 * shows only the count and Clear.
	 */
	bulkActions?: (selectedIds: Array<string | number>, clear: () => void) => React.ReactNode;
	/**
	 * Names a row for its checkbox, announced as "Select <name>". Defaults to the
	 * first column's value when that is text or a number, and to "row <id>" otherwise.
	 */
	getRowLabel?: (row: DataGridRow) => string;
}

// ── Constants ─────────────────────────────────────────────────────────────────

const STATUS_BADGE: Record<string, { label: string; tone: BadgeTone }> = {
	applied: { label: "Applied", tone: "upcoming" },
	interviewing: { label: "Interview", tone: "done" },
	offer: { label: "Offer", tone: "passed" },
	rejected: { label: "Rejected", tone: "pending" },
};

const PRIORITY_COLOR: Record<string, string> = {
	high: "var(--red-vivid)",
	medium: "var(--amber-vivid)",
	low: "var(--green-vivid)",
};

// ── Cell rendering ────────────────────────────────────────────────────────────

/**
 * A cell value renders as itself when it is a React element, and as its string
 * coercion otherwise.
 *
 * The coercion branch is byte-identical to what every cell used to get, so
 * strings, numbers, `0`, `false`, `null` and `undefined` all render exactly as
 * before — `null`/`undefined` as the empty string, everything else as
 * `String(value)`.
 */
function renderCellValue(value: unknown): React.ReactNode {
	return isValidElement(value) ? value : String(value ?? "");
}

/**
 * The two mappings DataGrid used to apply by matching a column's key, kept as
 * presets a column opts into. See the file docstring for why the key-matching
 * had to go.
 *
 * Both take the same `(value, row)` shape as any `render`, so they can be
 * pointed at from a column of any name.
 */
export const dataGridPresets = {
	/** Job-application status → `<Badge>`. Unknown values keep their own label at tone="neutral". */
	statusBadge: (value: unknown): React.ReactNode => {
		const entry = STATUS_BADGE[value as string];
		return <Badge tone={entry?.tone ?? "neutral"}>{entry?.label ?? String(value ?? "")}</Badge>;
	},

	/** high/medium/low → a coloured dot beside the capitalised value. */
	priorityDot: (value: unknown): React.ReactNode => {
		const color = PRIORITY_COLOR[value as string] ?? "var(--ink-4)";
		return (
			<span
				style={{
					display: "inline-flex",
					alignItems: "center",
					gap: 6,
				}}
			>
				<span
					data-part="priority-dot"
					style={{
						width: 6,
						height: 6,
						borderRadius: "50%",
						background: color,
						flexShrink: 0,
						display: "inline-block",
					}}
					aria-hidden="true"
				/>
				<span
					style={{
						fontSize: 12,
						textTransform: "capitalize",
					}}
				>
					{String(value ?? "")}
				</span>
			</span>
		);
	},
};

// ── Component ─────────────────────────────────────────────────────────────────

/** Ascending order, with missing values first (as `useSortableTable` does by default). */
function compareValues(a: unknown, b: unknown): number {
	if (a == null || b == null) return a == null ? (b == null ? 0 : -1) : 1;
	const [x, y] = [a as string | number, b as string | number];
	return x < y ? -1 : x > y ? 1 : 0;
}

/** Elements that handle Space themselves. */
const INTERACTIVE_SELECTOR = "button, a[href], input, select, textarea, [contenteditable='true']";

export const DataGrid = forwardRef<HTMLDivElement, DataGridProps>(function DataGrid(
	{
		columns,
		rows,
		loading = false,
		loadingText = "Loading…",
		emptyText = "No rows",
		bulkActions,
		getRowLabel,
		density = "comfortable",
		selectable = true,
		ariaLabel = "Data grid",
		pagination = true,
		page = 1,
		totalPages = 1,
		onPageChange,
		onSelectionChange,
		className,
		onKeyDown,
		...rest
	},
	ref,
) {
	// 1. Hooks
	const rowIds = rows.map((r) => r.id);
	const comparator = useCallback(
		(a: DataGridRow, b: DataGridRow, key: keyof DataGridRow) => {
			const sortValue = columns.find((c) => c.key === key)?.sortValue;
			return compareValues(sortValue?.(a) ?? a[key], sortValue?.(b) ?? b[key]);
		},
		[columns],
	);
	const { sorted, sortCol, sortDir, toggleSort } = useSortableTable<DataGridRow>(rows, {
		comparator,
	});
	const initialWidths = Object.fromEntries(columns.map((c) => [c.key, c.width]));
	const { widths, startResize } = useResizableColumns(initialWidths, { minWidth: 60 });
	const { selectedIds, isAllSelected, isIndeterminate, isSelected, toggle, toggleAll, clear } =
		useTableSelection(rowIds, { onSelectionChange });

	// 2. Space toggles the row. Arrow keys, Home and End belong to the inner Table,
	//    which already navigates any role="grid".
	const handleGridKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
		onKeyDown?.(e);
		// With no selection column, Space is left to the page so it still scrolls.
		if (e.defaultPrevented || e.key !== " " || !selectable) return;

		// Space on a control belongs to that control: select-all, the bulk actions,
		// the pagination buttons, any input a cell renders.
		const target = e.target as HTMLElement;
		if (target.closest(INTERACTIVE_SELECTOR)) return;

		// Only a data row toggles. The header, loading and empty rows do nothing.
		const tr = target.closest("tr");
		const tbody = tr?.parentElement;
		if (loading || !tr || tbody?.tagName !== "TBODY") return;
		const row = sorted[Array.from(tbody.children).indexOf(tr)];
		if (!row) return;
		e.preventDefault();
		toggle(row.id);
	};

	const selCols = selectable ? 1 : 0;
	const rowLabel = (row: DataGridRow): string => {
		if (getRowLabel) return getRowLabel(row);
		const first = columns[0] ? row[columns[0].key] : undefined;
		return (typeof first === "string" && first) || typeof first === "number"
			? String(first)
			: `row ${row.id}`;
	};

	const selectionCount = selectable ? selectedIds.length : 0;

	// 3. Render
	return (
		<div
			ref={ref}
			className={cls("ds-atom-datagrid glass", className)}
			onKeyDown={handleGridKeyDown}
			{...rest}
		>
			{/* Bulk-action bar — only when rows are selected */}
			{selectionCount > 0 && (
				<div className="ds-atom-datagrid-bulkbar">
					<span className="ds-atom-datagrid-bulkbar-count">{selectionCount} selected</span>
					{bulkActions?.(selectedIds, clear)}
					<Button variant="ghost" size="xs" style={{ marginLeft: "auto" }} onClick={clear}>
						Clear
					</Button>
				</div>
			)}

			{/* Scrollable table */}
			<div className="ds-atom-datagrid-scroll">
				<Table.Root
					// biome-ignore lint/a11y/useSemanticElements: role="grid" is intentional — DataGrid implements WAI-ARIA grid pattern requiring arrow key navigation
					role="grid"
					// Turns on Table's grid keyboard navigation, wanted with or without
					// selection. The ARIA attribute is only true when rows can be selected.
					multiSelectable
					aria-multiselectable={selectable || undefined}
					aria-busy={loading || undefined}
					ariaLabel={ariaLabel}
					density={density}
					style={{ tableLayout: "fixed", width: "100%" }}
				>
					<Table.Header>
						<Table.Row>
							{selectable ? (
								<Table.SelectAllCell
									isAllSelected={isAllSelected}
									isIndeterminate={isIndeterminate}
									onToggleAll={toggleAll}
								/>
							) : null}
							{columns.map((col) => (
								<Table.HeaderCell
									key={col.key}
									sortable={col.sortable}
									sortDir={sortCol === col.key ? sortDir : null}
									onToggleSort={() => toggleSort(col.key)}
									resizable
									// A column added after mount has no stored width yet.
									width={widths[col.key] ?? col.width}
									onResizeStart={(e) => startResize(col.key, e)}
									style={{ textAlign: col.align ?? "left" }}
								>
									{col.label}
								</Table.HeaderCell>
							))}
						</Table.Row>
					</Table.Header>

					<Table.Body>
						{loading ? (
							<Table.StateRow colSpan={columns.length + selCols}>{loadingText}</Table.StateRow>
						) : sorted.length === 0 ? (
							<Table.StateRow colSpan={columns.length + selCols}>{emptyText}</Table.StateRow>
						) : (
							sorted.map((row) => (
								<Table.Row key={String(row.id)} selected={selectable && isSelected(row.id)}>
									{selectable ? (
										<Table.SelectCell
											selected={isSelected(row.id)}
											onToggle={() => toggle(row.id)}
											ariaLabel={`Select ${rowLabel(row)}`}
										/>
									) : null}
									{columns.map((col) => (
										<Table.Cell key={col.key} style={{ textAlign: col.align ?? "left" }}>
											{col.render ? col.render(row[col.key], row) : renderCellValue(row[col.key])}
										</Table.Cell>
									))}
								</Table.Row>
							))
						)}
					</Table.Body>
				</Table.Root>
			</div>

			{/* Footer — sibling of scroll div, NOT inside Table.Root */}
			<div className="ds-atom-datagrid-footer">
				<span className="ds-atom-datagrid-footer-count">
					{loading ? "" : `${rows.length} ${rows.length === 1 ? "row" : "rows"}`}
				</span>
				{pagination ? (
					<Pagination
						totalPages={totalPages}
						currentPage={page}
						onPageChange={onPageChange ?? (() => {})}
						variant="full"
						ariaLabel="DataGrid pagination"
					/>
				) : null}
			</div>
		</div>
	);
});
