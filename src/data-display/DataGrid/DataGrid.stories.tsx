import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Badge } from "../../inputs/Badge";
import { Button } from "../../inputs/Button";
import { DataGrid, type DataGridColumn, type DataGridRow, dataGridPresets } from "./index";

// ── Sample data ───────────────────────────────────────────────────────────────

const COLS: DataGridColumn[] = [
	{ key: "company", label: "Company", width: 160, sortable: true },
	{ key: "role", label: "Role", width: 200, sortable: true },
	{ key: "status", label: "Status", width: 120, render: dataGridPresets.statusBadge },
	{ key: "salary", label: "Salary", width: 110, sortable: true, align: "right" },
	{
		key: "applied",
		label: "Applied",
		width: 110,
		sortable: true,
		sortValue: (row) => Date.parse(`${row.applied} 2026`),
	},
	{ key: "priority", label: "Priority", width: 110, render: dataGridPresets.priorityDot },
];

const ROWS: DataGridRow[] = [
	{
		id: 1,
		company: "Stripe",
		role: "Staff Engineer",
		status: "interviewing",
		salary: "$210k",
		applied: "Mar 12",
		priority: "high",
	},
	{
		id: 2,
		company: "Linear",
		role: "Product Engineer",
		status: "applied",
		salary: "$185k",
		applied: "Mar 18",
		priority: "high",
	},
	{
		id: 3,
		company: "Vercel",
		role: "Senior Engineer",
		status: "offer",
		salary: "$195k",
		applied: "Feb 28",
		priority: "medium",
	},
	{
		id: 4,
		company: "Notion",
		role: "Staff Engineer",
		status: "rejected",
		salary: "$190k",
		applied: "Feb 14",
		priority: "low",
	},
	{
		id: 5,
		company: "Figma",
		role: "Senior Engineer",
		status: "interviewing",
		salary: "$200k",
		applied: "Mar 02",
		priority: "medium",
	},
	{
		id: 6,
		company: "Anthropic",
		role: "Research Engineer",
		status: "applied",
		salary: "$240k",
		applied: "Mar 22",
		priority: "high",
	},
	{
		id: 7,
		company: "Vercel",
		role: "Frontend Engineer",
		status: "applied",
		salary: "$170k",
		applied: "Mar 25",
		priority: "low",
	},
];

// ── Wrapper components ────────────────────────────────────────────────────────

function DataGridDemo({ enablePagination = true }: { enablePagination?: boolean }) {
	const [page, setPage] = useState(1);
	const totalPages = enablePagination ? 3 : 1;
	return (
		<DataGrid
			columns={COLS}
			rows={ROWS}
			page={page}
			totalPages={totalPages}
			onPageChange={setPage}
		/>
	);
}

function DataGridSelectionDemo() {
	const [page, setPage] = useState(1);
	const [selected, setSelected] = useState<Array<string | number>>([]);
	return (
		<div>
			<div
				style={{
					marginBottom: 12,
					fontFamily: "var(--mono)",
					fontSize: 11,
					color: "var(--ink-3)",
				}}
			>
				Selected: [{selected.join(", ") || "—"}]
			</div>
			<DataGrid
				columns={COLS}
				rows={ROWS}
				page={page}
				totalPages={3}
				onPageChange={setPage}
				onSelectionChange={setSelected}
				bulkActions={(_ids, clear) => (
					<>
						<Button variant="secondary" size="xs">
							Export
						</Button>
						<Button variant="danger" size="xs" onClick={clear}>
							Archive
						</Button>
					</>
				)}
			/>
		</div>
	);
}

// ── Meta ──────────────────────────────────────────────────────────────────────

const meta: Meta<typeof DataGrid> = {
	title: "Data Display/DataGrid",
	component: DataGrid,
	argTypes: {
		columns: {
			control: false,
			description:
				"The columns: `key`, `label`, `width`, and optional `sortable`, `align`, `render` and `sortValue`.",
		},
		rows: { control: false, description: "The rows. Each needs a unique `id`." },
		bulkActions: { control: false },
		getRowLabel: { control: false },
		emptyText: { control: "text" },
		onPageChange: { control: false },
		onSelectionChange: { control: false },
		className: { control: false, description: "Class name added to the root element." },
		style: { control: false, description: "Inline styles for the root element." },
	},
	tags: ["autodocs"],
	parameters: {
		layout: "padded",
		docs: {
			description: {
				component:
					"A table you describe with `columns` and `rows`, with sorting, resizable columns, row selection and a footer pager built in. Use it when the data is an array; use `Table` when you need to lay out the cells yourself. The grid is one tab stop: arrow keys, Home and End move between cells, Enter sorts a focused header, and Space selects a row. Sorting orders the rows you pass in, so a server-paged grid sorts only the current page.",
			},
		},
	},
};

export default meta;
type Story = StoryObj<typeof DataGrid>;

// ── Stories ───────────────────────────────────────────────────────────────────

export const Default: Story = {
	parameters: {
		docs: {
			description: {
				story:
					"Seven rows, with a badge column and a coloured-dot column drawn by `dataGridPresets`.",
			},
		},
	},
	render: () => <DataGridDemo />,
};

export const Sortable: Story = {
	parameters: {
		docs: {
			description: {
				story:
					"Click any sortable header (Company, Role, Salary, Applied) to toggle asc/desc. The active column shows ▲ or ▼. Applied sorts by date, not by its text, through `sortValue`.",
			},
		},
	},
	render: () => <DataGridDemo />,
};

export const WithSelection: Story = {
	name: "With selection",
	parameters: {
		docs: {
			description: {
				story:
					"Check a row to show the bar above the table. Its buttons come from `bulkActions`, which receives the selected ids; the count and Clear are built in.",
			},
		},
	},
	render: () => <DataGridSelectionDemo />,
};

export const DarkMode: Story = {
	globals: { theme: "dark" },
	name: "Dark mode",
	decorators: [
		(Story) => (
			<div
				style={{
					background: "var(--cream-2)",
					padding: 32,
					borderRadius: 12,
				}}
			>
				<Story />
			</div>
		),
	],
	parameters: {
		docs: {
			description: {
				story: "On a dark surface.",
			},
		},
	},
	render: () => <DataGridDemo />,
};

// ── Compact ──────────────────────────────────────────────────────────────────

const COMPACT_COLS: DataGridColumn[] = [
	{ key: "company", label: "Company", width: 160, sortable: true },
	{ key: "role", label: "Role", width: 200 },
	{
		key: "stage",
		label: "Stage",
		width: 130,
		render: (v) => <Badge tone="info">{String(v)}</Badge>,
	},
	{ key: "salary", label: "Salary", width: 110, sortable: true, align: "right" },
];

const COMPACT_ROWS: DataGridRow[] = ROWS.slice(0, 5).map((r) => ({
	...r,
	stage: "shortlist",
	role: <em style={{ fontStyle: "italic" }}>{String(r.role)}</em>,
}));

export const CompactUnselectable: Story = {
	name: "Compact, no selection, no pager",
	parameters: {
		docs: {
			description: {
				story:
					'`density="cozy"` with `selectable={false}` gives 32px rows, and `pagination={false}` suits a list that fits on one page. Cells can hold any React element: Stage uses `render`, and Role passes an element as its value.',
			},
		},
	},
	render: () => (
		<DataGrid
			columns={COMPACT_COLS}
			rows={COMPACT_ROWS}
			density="cozy"
			selectable={false}
			pagination={false}
			ariaLabel="Shortlisted candidates"
		/>
	),
};

export const Empty: Story = {
	parameters: {
		docs: { description: { story: "With no rows, the body shows `emptyText`." } },
	},
	render: () => (
		<DataGrid
			columns={COLS}
			rows={[]}
			pagination={false}
			ariaLabel="Applications"
			emptyText="No applications match these filters"
		/>
	),
};

export const Loading: Story = {
	parameters: {
		docs: {
			description: {
				story: "While `loading` is on, the body shows `loadingText` instead of rows.",
			},
		},
	},
	render: () => (
		<DataGrid columns={COLS} rows={[]} loading pagination={false} ariaLabel="Applications" />
	),
};
