import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Pagination } from ".";

const meta: Meta<typeof Pagination> = {
	title: "Data Display/Pagination",
	component: Pagination,
	tags: ["autodocs"],
	parameters: {
		layout: "centered",
		docs: {
			description: {
				component:
					"Moves between pages of a list. `full` shows numbered buttons and the current position; `compact` shows only the position between two arrows, for narrow spaces. Past seven pages the middle collapses to an ellipsis. It is controlled: pass `currentPage` and update it in `onPageChange`.",
			},
		},
	},
	argTypes: {
		totalPages: { control: "number" },
		currentPage: { control: "number" },
		onPageChange: { control: false },
		className: { control: false },
		style: { control: false },
	},
};

export default meta;
type Story = StoryObj<typeof Pagination>;

// ─── Controlled demo wrapper ────────────────────────────────────────────────

function PaginationDemo(props: {
	totalPages: number;
	initialPage?: number;
	variant?: "full" | "compact";
	/** Distinct name per instance: stories render several side by side, and two
	 *  <nav> landmarks sharing a name are indistinguishable in a screen reader's
	 *  landmark list (axe: landmark-unique). */
	ariaLabel?: string;
}) {
	const [page, setPage] = useState(props.initialPage ?? 3);
	return (
		<Pagination
			totalPages={props.totalPages}
			currentPage={page}
			onPageChange={setPage}
			variant={props.variant ?? "full"}
			ariaLabel={props.ariaLabel}
		/>
	);
}

// ─── Source code strings ─────────────────────────────────────────────────────

const SRC: Record<string, string> = {
	FullVariant: `<Pagination
  totalPages={12}
  currentPage={page}
  onPageChange={setPage}
  variant="full"
/>`,
	CompactVariant: `<Pagination
  totalPages={12}
  currentPage={page}
  onPageChange={setPage}
  variant="compact"
/>`,
};

// ─── Stories ─────────────────────────────────────────────────────────────────

/**
 * Full variant with 12 pages. Shows ellipsis when page range exceeds window.
 * Controlled — click to navigate.
 */
export const FullVariant: Story = {
	parameters: {
		docs: { source: { code: SRC.FullVariant } },
	},
	render: () => <PaginationDemo totalPages={12} initialPage={3} />,
};

/**
 * Compact variant shows 'N / M' text between prev/next arrows.
 */
export const CompactVariant: Story = {
	parameters: {
		docs: { source: { code: SRC.CompactVariant } },
	},
	render: () => (
		<PaginationDemo
			totalPages={12}
			initialPage={3}
			variant="compact"
			ariaLabel="Pagination (compact)"
		/>
	),
};

/**
 * First page — previous button is disabled.
 */
export const FirstPage: Story = {
	render: () => <PaginationDemo totalPages={12} initialPage={1} />,
};

/**
 * Last page — next button is disabled.
 */
export const LastPage: Story = {
	render: () => <PaginationDemo totalPages={12} initialPage={12} />,
};

/**
 * Seven pages or fewer: all page buttons shown, no ellipsis.
 */
export const FewPages: Story = {
	render: () => <PaginationDemo totalPages={5} initialPage={2} />,
};

/**
 * Both variants on a dark surface.
 */
export const DarkMode: Story = {
	globals: { theme: "dark" },
	render: () => (
		<div
			style={{
				background: "var(--cream-2)",
				padding: 32,
				borderRadius: 8,
				overflowX: "auto",
				minWidth: 0,
				display: "flex",
				flexDirection: "column",
				gap: 24,
			}}
		>
			<div>
				<p
					style={{
						color: "var(--ink-3)",
						fontSize: 12,
						marginBottom: 12,
						fontFamily: "var(--font)",
					}}
				>
					Full variant
				</p>
				<PaginationDemo totalPages={12} initialPage={6} ariaLabel="Pagination (full)" />
			</div>
			<div>
				<p
					style={{
						color: "var(--ink-3)",
						fontSize: 12,
						marginBottom: 12,
						fontFamily: "var(--font)",
					}}
				>
					Compact variant
				</p>
				<PaginationDemo
					totalPages={12}
					initialPage={6}
					variant="compact"
					ariaLabel="Pagination (compact)"
				/>
			</div>
		</div>
	),
};
