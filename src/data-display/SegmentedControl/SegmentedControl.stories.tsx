import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { SegmentedControl, type SegmentedOption } from ".";
const SRC = {
	Default: `const [v, setV] = useState("week");
return (
  <SegmentedControl
    options={[{ value: "day", label: "Day" }, { value: "week", label: "Week" }, { value: "month", label: "Month" }]}
    value={v}
    onChange={setV}
    ariaLabel="View mode"
  />
);`,
	TwoOptions: `const [v, setV] = useState("active");
return (
  <SegmentedControl
    options={[{ value: "active", label: "Active" }, { value: "archived", label: "Archived" }]}
    value={v}
    onChange={setV}
    ariaLabel="Status filter"
  />
);`,
	FiveOptions: `const [v, setV] = useState("1m");
return (
  <SegmentedControl
    options={[
      { value: "1d", label: "1D" },
      { value: "1w", label: "1W" },
      { value: "1m", label: "1M" },
      { value: "3m", label: "3M" },
      { value: "1y", label: "1Y" },
    ]}
    value={v}
    onChange={setV}
    ariaLabel="Time period"
  />
);`,
	Sizes: `<SegmentedControl options={options} value={v} onChange={setV} ariaLabel="View mode small" size="sm" />
<SegmentedControl options={options} value={v} onChange={setV} ariaLabel="View mode medium" size="md" />
<SegmentedControl options={options} value={v} onChange={setV} ariaLabel="View mode large" size="lg" />`,
	Disabled: `<SegmentedControl
  options={[{ value: "day", label: "Day" }, { value: "week", label: "Week" }, { value: "month", label: "Month" }]}
  value="week"
  onChange={() => {}}
  ariaLabel="View mode (disabled)"
  disabled
/>`,
	WithDisabledOption: `const [v, setV] = useState("list");
return (
  <SegmentedControl
    options={[
      { value: "list", label: "List" },
      { value: "board", label: "Board", disabled: true },
      { value: "calendar", label: "Calendar" },
    ]}
    value={v}
    onChange={setV}
    ariaLabel="View layout"
  />
);`,
	Toned: `const [v, setV] = useState("wait");
return (
  <SegmentedControl
    options={[
      { value: "advanced", label: "Advanced", tone: { fg: "var(--green)", activeBg: "color-mix(in srgb, var(--green) 16%, transparent)" } },
      { value: "wait", label: "Wait", tone: { fg: "var(--ink)", activeBg: "color-mix(in srgb, var(--ink) 12%, transparent)" } },
      { value: "closed", label: "Closed", tone: { fg: "var(--red)", activeBg: "color-mix(in srgb, var(--red) 14%, transparent)" } },
    ]}
    value={v}
    onChange={setV}
    ariaLabel="Outcome"
  />
);`,
	DarkMode: `const [view, setView] = useState("week");
return (
  <SegmentedControl
    options={[{ value: "day", label: "Day" }, { value: "week", label: "Week" }, { value: "month", label: "Month" }]}
    value={view}
    onChange={setView}
    ariaLabel="View mode (dark)"
  />
);`,
	Playground: `const [v, setV] = useState("week");
return (
  <SegmentedControl
    options={[{ value: "day", label: "Day" }, { value: "week", label: "Week" }, { value: "month", label: "Month" }]}
    value={v}
    onChange={setV}
    size="md"
    ariaLabel="Playground"
  />
);`,
};

const meta: Meta<typeof SegmentedControl> = {
	title: "Data Display/SegmentedControl",
	component: SegmentedControl,
	tags: ["autodocs"],
	parameters: {
		layout: "padded",
		docs: {
			description: {
				component:
					"Pill-style single-select control for switching between a small set of mutually exclusive options, styled as a connected button group.",
			},
		},
	},
	argTypes: {
		options: {
			control: false,
			description:
				"Array of option objects with `value` and `label`; each may also include `disabled`.",
			table: { type: { summary: "{ value: string; label: string; disabled?: boolean }[]" } },
		},
		value: {
			control: "text",
			description: "Controlled selected value matching one of the option values.",
			table: { type: { summary: "string" } },
		},
		onChange: {
			control: false,
			description: "Called with the new value when the user selects a different option.",
			table: { type: { summary: "(value: string) => void" } },
		},
		size: {
			control: { type: "select" },
			options: ["sm", "md", "lg"],
			description: "Size of the control - sm, md (default), or lg.",
			table: { type: { summary: '"sm" | "md" | "lg"' } },
		},
		disabled: {
			control: "boolean",
			description: "When true, disables all options in the control.",
			table: { type: { summary: "boolean" } },
		},
		ariaLabel: {
			control: "text",
			description: "Accessible label for the radiogroup container.",
			table: { type: { summary: "string" } },
		},
		className: { control: false, table: { type: { summary: "string" } } },
		style: { control: false, table: { type: { summary: "React.CSSProperties" } } },
	},
};
export default meta;
type Story = StoryObj<typeof SegmentedControl>;

const VIEW_OPTIONS: SegmentedOption[] = [
	{ value: "day", label: "Day" },
	{ value: "week", label: "Week" },
	{ value: "month", label: "Month" },
];

const TWO_OPTIONS: SegmentedOption[] = [
	{ value: "active", label: "Active" },
	{ value: "archived", label: "Archived" },
];

const FIVE_OPTIONS: SegmentedOption[] = [
	{ value: "1d", label: "1D" },
	{ value: "1w", label: "1W" },
	{ value: "1m", label: "1M" },
	{ value: "3m", label: "3M" },
	{ value: "1y", label: "1Y" },
];

const WITH_DISABLED_OPTION: SegmentedOption[] = [
	{ value: "list", label: "List" },
	{ value: "board", label: "Board", disabled: true },
	{ value: "calendar", label: "Calendar" },
];

// Per-option `tone` recolors the ACTIVE segment — here a 3-way outcome toggle
// (Advanced=green, Wait=neutral ink, Closed=red) using DS CSS-var tokens.
const OUTCOME_OPTIONS: SegmentedOption[] = [
	{
		value: "advanced",
		label: "Advanced",
		tone: { fg: "var(--green)", activeBg: "color-mix(in srgb, var(--green) 16%, transparent)" },
	},
	{
		value: "wait",
		label: "Wait",
		tone: { fg: "var(--ink)", activeBg: "color-mix(in srgb, var(--ink) 12%, transparent)" },
	},
	{
		value: "closed",
		label: "Closed",
		tone: { fg: "var(--red)", activeBg: "color-mix(in srgb, var(--red) 14%, transparent)" },
	},
];

/** Three options, one selected. Arrow keys move the selection. */
export const Default: Story = {
	parameters: { docs: { source: { code: SRC.Default } } },
	render: () => {
		const [v, setV] = useState("week");
		return (
			<SegmentedControl options={VIEW_OPTIONS} value={v} onChange={setV} ariaLabel="View mode" />
		);
	},
};

/** The smallest useful set. */
export const TwoOptions: Story = {
	parameters: { docs: { source: { code: SRC.TwoOptions } } },
	render: () => {
		const [v, setV] = useState("active");
		return (
			<SegmentedControl options={TWO_OPTIONS} value={v} onChange={setV} ariaLabel="Status filter" />
		);
	},
};

/** Five short options. Beyond that, a `Select` reads better. */
export const FiveOptions: Story = {
	parameters: { docs: { source: { code: SRC.FiveOptions } } },
	render: () => {
		const [v, setV] = useState("1m");
		return (
			<SegmentedControl options={FIVE_OPTIONS} value={v} onChange={setV} ariaLabel="Time period" />
		);
	},
};

/** The three sizes. */
export const Sizes: Story = {
	parameters: { docs: { source: { code: SRC.Sizes } } },
	render: () => {
		const [sm, setSm] = useState("week");
		const [md, setMd] = useState("week");
		const [lg, setLg] = useState("week");
		return (
			<div style={{ display: "flex", flexDirection: "column", gap: 16, alignItems: "flex-start" }}>
				<div style={{ display: "flex", alignItems: "center", gap: 12 }}>
					<span
						style={{
							fontFamily: "var(--mono)",
							fontSize: 10,
							color: "var(--ink-4)",
							fontWeight: 600,
							width: 24,
						}}
					>
						SM
					</span>
					<SegmentedControl
						options={VIEW_OPTIONS}
						value={sm}
						onChange={setSm}
						ariaLabel="View mode small"
						size="sm"
					/>
				</div>
				<div style={{ display: "flex", alignItems: "center", gap: 12 }}>
					<span
						style={{
							fontFamily: "var(--mono)",
							fontSize: 10,
							color: "var(--ink-4)",
							fontWeight: 600,
							width: 24,
						}}
					>
						MD
					</span>
					<SegmentedControl
						options={VIEW_OPTIONS}
						value={md}
						onChange={setMd}
						ariaLabel="View mode medium"
						size="md"
					/>
				</div>
				<div style={{ display: "flex", alignItems: "center", gap: 12 }}>
					<span
						style={{
							fontFamily: "var(--mono)",
							fontSize: 10,
							color: "var(--ink-4)",
							fontWeight: 600,
							width: 24,
						}}
					>
						LG
					</span>
					<SegmentedControl
						options={VIEW_OPTIONS}
						value={lg}
						onChange={setLg}
						ariaLabel="View mode large"
						size="lg"
					/>
				</div>
			</div>
		);
	},
};

/** The whole control disabled. */
export const Disabled: Story = {
	parameters: { docs: { source: { code: SRC.Disabled } } },
	render: () => (
		<SegmentedControl
			options={VIEW_OPTIONS}
			value="week"
			onChange={() => {}}
			ariaLabel="View mode (disabled)"
			disabled
		/>
	),
};

/** One option disabled; arrow keys skip it. */
export const WithDisabledOption: Story = {
	parameters: { docs: { source: { code: SRC.WithDisabledOption } } },
	render: () => {
		const [v, setV] = useState("list");
		return (
			<SegmentedControl
				options={WITH_DISABLED_OPTION}
				value={v}
				onChange={setV}
				ariaLabel="View layout"
			/>
		);
	},
};

export const Toned: Story = {
	parameters: {
		docs: {
			source: { code: SRC.Toned },
			description: {
				story:
					"Per-option `tone` ({ fg, activeBg }) recolors the active segment. Options without one keep the accent. Useful for outcome toggles (e.g. Advanced/Wait/Closed).",
			},
		},
	},
	render: () => {
		const [v, setV] = useState("wait");
		return (
			<SegmentedControl options={OUTCOME_OPTIONS} value={v} onChange={setV} ariaLabel="Outcome" />
		);
	},
};

/** On a dark surface. */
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
	render: () => {
		const [view, setView] = useState("week");
		const [period, setPeriod] = useState("1m");
		return (
			<div style={{ display: "flex", flexDirection: "column", gap: 16, alignItems: "flex-start" }}>
				<SegmentedControl
					options={VIEW_OPTIONS}
					value={view}
					onChange={setView}
					ariaLabel="View mode (dark)"
				/>
				<SegmentedControl
					options={FIVE_OPTIONS}
					value={period}
					onChange={setPeriod}
					ariaLabel="Time period (dark)"
				/>
				<SegmentedControl
					options={VIEW_OPTIONS}
					value="week"
					onChange={() => {}}
					ariaLabel="Disabled (dark)"
					disabled
				/>
			</div>
		);
	},
};

/** Try the props with the controls. */
export const Playground: Story = {
	parameters: { docs: { source: { code: SRC.Playground } } },
	args: {
		options: VIEW_OPTIONS,
		value: "week",
		size: "md",
		disabled: false,
		ariaLabel: "Playground",
	},
	argTypes: {
		size: { control: { type: "select", options: ["sm", "md", "lg"] } },
		disabled: { control: "boolean" },
	},
	render: (args) => {
		const [v, setV] = useState(args.value);
		return <SegmentedControl {...args} value={v} onChange={setV} />;
	},
};
