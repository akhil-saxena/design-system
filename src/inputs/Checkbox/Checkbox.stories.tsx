import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Checkbox } from ".";
const SRC = {
	Default: `<Checkbox label="I agree" />`,
	Checked: `<Checkbox label="I agree" defaultChecked />`,
	Disabled: `<Checkbox label="I agree" disabled />`,
	DisabledChecked: `<Checkbox label="I agree" disabled defaultChecked />`,
	NoLabel: '<Checkbox aria-label="Standalone checkbox" />',
	Controlled: `const [checked, setChecked] = useState(false);
return (
  <Checkbox
    label={\`Checked: \${checked}\`}
    checked={checked}
    onChange={(e) => setChecked(e.target.checked)}
  />
);`,
	Playground: `<Checkbox label="Playground" disabled={false} defaultChecked={false} />`,
	DarkMode: `<Checkbox label="Default" />
<Checkbox label="Checked" defaultChecked />
<Checkbox label="Disabled" disabled />
<Checkbox label="Disabled + Checked" disabled defaultChecked />`,
};

const meta: Meta<typeof Checkbox> = {
	title: "Inputs/Checkbox",
	component: Checkbox,
	tags: ["autodocs"],
	parameters: {
		layout: "centered",
		docs: {
			description: {
				component:
					'Checkbox with a label, built on a real `<input type="checkbox">`, so it works in forms and with the keyboard. It has an indeterminate state for a parent whose children are partly selected, and takes `hint` and `errorMessage` like the other fields.',
			},
		},
	},
	args: { label: "I agree" },
	argTypes: {
		label: { control: "text", description: "Visible text label rendered beside the checkbox." },
		disabled: { control: "boolean", description: "When true, disables the checkbox and dims it." },
		indeterminate: {
			control: "boolean",
			description: "Sets the native DOM indeterminate property (tri-state).",
		},
		checked: { control: "boolean", description: "Controlled checked state." },
		defaultChecked: { control: "boolean", description: "Initial checked state when uncontrolled." },
		hint: { control: "text", description: "Help text under the checkbox, announced with it." },
		error: {
			control: "boolean",
			description: "Marks the checkbox invalid and outlines the box in red.",
		},
		errorMessage: {
			control: "text",
			description: "Error text under the checkbox. Setting it also marks it invalid.",
		},
		className: { control: false, description: "Extra class names for the label element." },
		style: { control: false, description: "Inline styles for the label element." },
	},
};

export default meta;

type Story = StoryObj<typeof Checkbox>;

export const Default: Story = {
	parameters: { docs: { source: { code: SRC.Default } } },
	// The key remounts the checkbox when the control changes `defaultChecked`, which
	// React reads only once.
	render: (args) => <Checkbox key={String(args.defaultChecked)} {...args} />,
};
export const Checked: Story = {
	args: { defaultChecked: true },
	parameters: { docs: { source: { code: SRC.Checked } } },
};
export const Disabled: Story = {
	args: { disabled: true },
	parameters: { docs: { source: { code: SRC.Disabled } } },
};
export const DisabledChecked: Story = {
	args: { disabled: true, defaultChecked: true },
	parameters: { docs: { source: { code: SRC.DisabledChecked } } },
};
export const NoLabel: Story = {
	// "No label" means no *visible* label — the control still needs an accessible
	// name, or it reaches assistive tech as an unnamed checkbox. This story
	// documents the correct label-less pattern rather than an inaccessible one.
	args: { label: undefined, "aria-label": "Standalone checkbox" },
	parameters: { docs: { source: { code: SRC.NoLabel } } },
};

export const Controlled: Story = {
	parameters: { docs: { source: { code: SRC.Controlled } } },
	render: () => {
		const [checked, setChecked] = useState(false);
		return (
			<Checkbox
				label={`Checked: ${checked}`}
				checked={checked}
				onChange={(e) => setChecked(e.target.checked)}
			/>
		);
	},
};

export const Indeterminate: Story = {
	render: () => (
		<div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
			<Checkbox label="Select all (some selected)" indeterminate />
			<div style={{ display: "flex", flexDirection: "column", gap: 8, paddingLeft: 26 }}>
				<Checkbox label="Invoices" defaultChecked />
				<Checkbox label="Receipts" />
				<Checkbox label="Statements" defaultChecked />
			</div>
		</div>
	),
};

export const WithHint: Story = {
	args: { label: "Email me product updates", hint: "About once a month. Unsubscribe at any time." },
};

export const WithError: Story = {
	args: { label: "I accept the terms", errorMessage: "Accept the terms to continue." },
};

export const LongLabel: Story = {
	render: () => (
		<div style={{ width: 260 }}>
			<Checkbox label="Keep me signed in on this device, and remember my workspace the next time I open the app" />
		</div>
	),
};

export const DarkMode: Story = {
	globals: { theme: "dark" },
	parameters: { docs: { source: { code: SRC.DarkMode } } },
	render: () => (
		<div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
			<Checkbox label="Default" />
			<Checkbox label="Checked" defaultChecked />
			<Checkbox label="Disabled" disabled />
			<Checkbox label="Disabled + Checked" disabled defaultChecked />
		</div>
	),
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
};

// Story notes for the docs page, kept in one place so they read as a set.
const NOTES: Array<[{ parameters?: Record<string, unknown> }, string]> = [
	[Default, "Unchecked. Use the controls to try each state."],
	[Checked, "Checked."],
	[Disabled, "Disabled: dimmed and out of the tab order."],
	[DisabledChecked, "Disabled and checked."],
	[
		NoLabel,
		"Without visible text, for a table row. Give it an `aria-label`. The box keeps a 24px pointer target.",
	],
	[Controlled, "Controlled from state."],
	[
		Indeterminate,
		"`indeterminate` for a parent whose children are partly selected. It shows a dash in place of the tick.",
	],
	[WithHint, "`hint` under the checkbox, announced with it."],
	[WithError, "`errorMessage` outlines the box in red and explains what is needed."],
	[LongLabel, "A long label wraps beside the box."],
	[DarkMode, "The states on a dark surface."],
];
for (const [story, note] of NOTES) {
	const docs = (story.parameters?.docs ?? {}) as Record<string, unknown>;
	story.parameters = { ...story.parameters, docs: { ...docs, description: { story: note } } };
}
