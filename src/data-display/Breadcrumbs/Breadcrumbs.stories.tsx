import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { type BreadcrumbItem, Breadcrumbs } from ".";
const SRC = {
	Default: `<Breadcrumbs
  items={[
    { label: "Home", href: "/" },
    { label: "Section", href: "/section" },
    { label: "Current Page" },
  ]}
/>`,
	ShortPath: `<Breadcrumbs
  items={[
    { label: "Home", href: "/" },
    { label: "Current Page" },
  ]}
/>`,
	DeepPath: `<Breadcrumbs
  items={[
    { label: "Home", href: "/" },
    { label: "Workspace", href: "/workspace" },
    { label: "Projects", href: "/workspace/projects" },
    { label: "2024 Q4", href: "/workspace/projects/2024-q4" },
    { label: "Sprint 12", href: "/workspace/projects/2024-q4/sprint-12" },
    { label: "Tasks", href: "/workspace/projects/2024-q4/sprint-12/tasks" },
    { label: "Fix breadcrumb truncation" },
  ]}
  maxVisible={4}
/>`,
	DeepPathMaxVisible3: `<Breadcrumbs
  items={[
    { label: "Home", href: "/" },
    { label: "Workspace", href: "/workspace" },
    { label: "Projects", href: "/workspace/projects" },
    { label: "2024 Q4", href: "/workspace/projects/2024-q4" },
    { label: "Sprint 12", href: "/workspace/projects/2024-q4/sprint-12" },
    { label: "Tasks", href: "/workspace/projects/2024-q4/sprint-12/tasks" },
    { label: "Fix breadcrumb truncation" },
  ]}
  maxVisible={3}
/>`,
	AllLinks: `<Breadcrumbs
  items={[
    { label: "Home", href: "/" },
    { label: "Products", href: "/products" },
    { label: "Electronics", href: "/products/electronics" },
    { label: "Laptops", href: "/products/electronics/laptops" },
  ]}
/>`,
	MixedLinkPlain: `<Breadcrumbs
  items={[
    { label: "Home" },
    { label: "Section", href: "/section" },
    { label: "Subsection", href: "/section/sub" },
    { label: "Current Page" },
  ]}
/>`,
	DarkMode: `<Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Section", href: "/section" }, { label: "Current Page" }]} />
<Breadcrumbs items={SEVEN_ITEMS} maxVisible={4} />`,
	Playground: `<Breadcrumbs
  items={[
    { label: "Home", href: "/" },
    { label: "Section", href: "/section" },
    { label: "Current Page" },
  ]}
  maxVisible={4}
  ariaLabel="Breadcrumb"
/>`,
};

const meta: Meta<typeof Breadcrumbs> = {
	title: "Data Display/Breadcrumbs",
	component: Breadcrumbs,
	tags: ["autodocs"],
	parameters: {
		layout: "padded",
		docs: {
			description: {
				component:
					"Hierarchical navigation trail with configurable max-visible items and automatic ellipsis collapse for deep paths.",
			},
		},
	},
	argTypes: {
		items: {
			control: false,
			description: "Ordered list of breadcrumb items; last item is the current page.",
		},
		maxVisible: {
			control: "number",
			description: "Maximum items shown before collapsing middle items into a '…' overflow menu.",
		},
		ariaLabel: { control: "text", description: "Accessible label for the nav landmark." },
		className: { control: false, description: "Class name added to the `<nav>` element." },
		style: { control: false, description: "Inline styles for the `<nav>` element." },
	},
};
export default meta;
type Story = StoryObj<typeof Breadcrumbs>;

// ─── Shared fixtures ───────────────────────────────────────────────────────

const THREE_ITEMS: BreadcrumbItem[] = [
	{ label: "Home", href: "/" },
	{ label: "Section", href: "/section" },
	{ label: "Current Page" },
];

const TWO_ITEMS: BreadcrumbItem[] = [{ label: "Home", href: "/" }, { label: "Current Page" }];

const SEVEN_ITEMS: BreadcrumbItem[] = [
	{ label: "Home", href: "/" },
	{ label: "Workspace", href: "/workspace" },
	{ label: "Projects", href: "/workspace/projects" },
	{ label: "2024 Q4", href: "/workspace/projects/2024-q4" },
	{ label: "Sprint 12", href: "/workspace/projects/2024-q4/sprint-12" },
	{ label: "Tasks", href: "/workspace/projects/2024-q4/sprint-12/tasks" },
	{ label: "Fix breadcrumb truncation" },
];

const ALL_LINKS: BreadcrumbItem[] = [
	{ label: "Home", href: "/" },
	{ label: "Products", href: "/products" },
	{ label: "Electronics", href: "/products/electronics" },
	{ label: "Laptops", href: "/products/electronics/laptops" },
];

const MIXED_ITEMS: BreadcrumbItem[] = [
	{ label: "Home" },
	{ label: "Section", href: "/section" },
	{ label: "Subsection", href: "/section/sub" },
	{ label: "Current Page" },
];

// ─── Stories ───────────────────────────────────────────────────────────────

/** Default 3-item path - Home / Section / Current Page */
export const Default: Story = {
	parameters: { docs: { source: { code: SRC.Default } } },
	// Args-driven, so the maxVisible and ariaLabel controls apply to it.
	args: { items: THREE_ITEMS, maxVisible: 4, ariaLabel: "Breadcrumb" },
	render: (args) => <Breadcrumbs {...args} />,
};

/** Short 2-item path - Home / Current Page */
export const ShortPath: Story = {
	parameters: { docs: { source: { code: SRC.ShortPath } } },
	render: () => <Breadcrumbs items={TWO_ITEMS} />,
};

/** 7-item deep path with maxVisible=4 - first + ellipsis + last 2 visible */
export const DeepPath: Story = {
	parameters: { docs: { source: { code: SRC.DeepPath } } },
	render: () => (
		<div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
			<div>
				<p
					style={{
						fontFamily: "var(--mono)",
						fontSize: 10,
						color: "var(--ink-4)",
						fontWeight: 600,
						marginBottom: 8,
					}}
				>
					maxVisible=4 (default)
				</p>
				<Breadcrumbs items={SEVEN_ITEMS} maxVisible={4} />
			</div>
		</div>
	),
};

/** 7-item path with maxVisible=3 - tighter truncation */
export const DeepPathMaxVisible3: Story = {
	parameters: { docs: { source: { code: SRC.DeepPathMaxVisible3 } } },
	render: () => (
		<div>
			<p
				style={{
					fontFamily: "var(--mono)",
					fontSize: 10,
					color: "var(--ink-4)",
					fontWeight: 600,
					marginBottom: 8,
				}}
			>
				maxVisible=3 - first + ellipsis + last 1
			</p>
			<Breadcrumbs items={SEVEN_ITEMS} maxVisible={3} />
		</div>
	),
};

/** All items have href - fully-linked path */
export const AllLinks: Story = {
	parameters: { docs: { source: { code: SRC.AllLinks } } },
	render: () => <Breadcrumbs items={ALL_LINKS} />,
};

/** Mixed - first and last are spans, middle items have hrefs */
export const MixedLinkPlain: Story = {
	parameters: { docs: { source: { code: SRC.MixedLinkPlain } } },
	render: () => <Breadcrumbs items={MIXED_ITEMS} />,
};

/** A long crumb ends in an ellipsis; the current page gets more room than its ancestors. */
export const LongLabels: Story = {
	render: () => (
		<div style={{ maxWidth: 560 }}>
			<Breadcrumbs
				items={[
					{ label: "Home", href: "/" },
					{
						label: "Quarterly planning and budget reviews for the platform team",
						href: "/planning",
					},
					{
						label: "A document with a very long title that would not fit on one line of the trail",
					},
				]}
			/>
		</div>
	),
};

/**
 * Crumbs with `onClick` and no `href`, for a client-side router. Each is a button,
 * so it works from the keyboard. Click one and the trail shortens to it.
 */
export const ClickOnly: Story = {
	render: function ClickOnlyStory() {
		const all = ["Home", "Workspace", "Projects", "Sprint 12"];
		const [depth, setDepth] = useState(all.length);
		return (
			<Breadcrumbs
				items={all.slice(0, depth).map((label, i) => ({ label, onClick: () => setDepth(i + 1) }))}
			/>
		);
	},
};

/** Dark mode variant */
export const DarkMode: Story = {
	globals: { theme: "dark" },
	parameters: { docs: { source: { code: SRC.DarkMode } } },
	decorators: [
		(Story) => (
			<div
				style={{
					background: "var(--cream-2)",
					padding: 16,
					borderRadius: 8,
					overflowX: "auto",
					minWidth: 0,
				}}
			>
				<Story />
			</div>
		),
	],
	// Distinct ariaLabels: two <nav> landmarks with the same name in one view are
	// indistinguishable to a screen reader's landmark list.
	render: () => (
		<div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
			<Breadcrumbs items={THREE_ITEMS} ariaLabel="Breadcrumb (short)" />
			<Breadcrumbs items={SEVEN_ITEMS} maxVisible={4} ariaLabel="Breadcrumb (collapsed)" />
		</div>
	),
};

/** Interactive playground - use controls to adjust props */
export const Playground: Story = {
	parameters: { docs: { source: { code: SRC.Playground } } },
	args: {
		items: THREE_ITEMS,
		maxVisible: 4,
		ariaLabel: "Breadcrumb",
	},
	argTypes: {
		maxVisible: { control: { type: "number", min: 2, max: 10, step: 1 } },
		ariaLabel: { control: "text" },
	},
	render: (args) => <Breadcrumbs {...args} />,
};
