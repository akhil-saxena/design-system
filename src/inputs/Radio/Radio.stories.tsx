import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Radio, RadioGroup } from ".";

const meta: Meta<typeof RadioGroup> = {
	title: "Inputs/Radio",
	component: RadioGroup,
	subcomponents: { Radio },
	tags: ["autodocs"],
	parameters: {
		layout: "centered",
		docs: {
			description: {
				component:
					'A set of options where one is selected. `RadioGroup` owns the `name`, the selected value and the label, hint and error; each `Radio` is a real `<input type="radio">`, so arrow keys move the selection and the group works in a form. The group is uncontrolled with `defaultValue`, or controlled with `value` and `onChange`.',
			},
		},
	},
	args: {
		name: "plan",
		defaultValue: "team",
		orientation: "vertical",
		disabled: false,
		error: false,
	},
	argTypes: {
		name: { control: "text", description: "The `name` shared by every radio in the group." },
		label: { control: "text", description: "Group label, rendered as a `<legend>`." },
		hint: { control: "text", description: "Help text under the group, announced with it." },
		error: {
			control: "boolean",
			description: "Marks the group invalid and outlines the unselected rings in red.",
		},
		errorMessage: {
			control: "text",
			description: "Error text under the group. Setting it also marks the group invalid.",
		},
		orientation: {
			control: "inline-radio",
			options: ["vertical", "horizontal"],
			description: "A column, or a row that wraps.",
		},
		disabled: { control: "boolean", description: "Disables every radio in the group." },
		defaultValue: {
			control: "select",
			options: ["solo", "team", "company"],
			description: "The value selected at first, when the group is uncontrolled.",
		},
		value: {
			control: false,
			description: "The selected value, when the group is controlled. Use with `onChange`.",
		},
		onChange: { control: false, description: "Called with the new value and the change event." },
		children: { control: false, description: "The `Radio` options." },
		className: { control: false, description: "Class name added to the `radiogroup` element." },
		style: { control: false, description: "Inline styles for the `radiogroup` element." },
	},
};

export default meta;
type Story = StoryObj<typeof RadioGroup>;

const plans = (
	<>
		<Radio value="solo" label="Solo" />
		<Radio value="team" label="Team" />
		<Radio value="company" label="Company" />
	</>
);

export const Default: Story = {
	parameters: {
		docs: {
			description: {
				story:
					"Uncontrolled: the group keeps its own selection, starting from `defaultValue`. Use the controls to try each prop.",
			},
		},
	},
	// The key remounts the group when the control changes `defaultValue`, which React
	// reads only once.
	render: (args) => (
		<RadioGroup key={args.defaultValue} {...args}>
			{plans}
		</RadioGroup>
	),
};

export const WithLabelAndHint: Story = {
	args: { label: "Plan", hint: "You can change this later in settings." },
	parameters: {
		docs: {
			description: {
				story: "`label` names the group for assistive technology and `hint` is announced with it.",
			},
		},
	},
	render: Default.render,
};

export const WithError: Story = {
	args: { label: "Plan", defaultValue: undefined, errorMessage: "Choose a plan to continue." },
	parameters: {
		docs: {
			description: {
				story:
					"`errorMessage` explains what is needed and outlines the rings in red until one is chosen.",
			},
		},
	},
	render: Default.render,
};

export const Horizontal: Story = {
	args: { label: "Billing", orientation: "horizontal", name: "billing", defaultValue: "team" },
	parameters: {
		docs: {
			description: {
				story: '`orientation="horizontal"` for two or three short options. The row wraps.',
			},
		},
	},
	render: Default.render,
};

export const Controlled: Story = {
	parameters: {
		docs: {
			description: { story: "Controlled: the parent holds the value and passes `onChange`." },
		},
	},
	render: function ControlledStory(args) {
		const [value, setValue] = useState("team");
		return (
			<div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
				<RadioGroup {...args} name="controlled" value={value} onChange={setValue}>
					{plans}
				</RadioGroup>
				<span style={{ fontFamily: "var(--font)", fontSize: 12, color: "var(--ink-3)" }}>
					Selected: {value}
				</span>
			</div>
		);
	},
};

export const Disabled: Story = {
	parameters: {
		docs: {
			description: {
				story:
					"Disable one option with `disabled` on the `Radio`, or the whole group with `disabled` on `RadioGroup`.",
			},
		},
	},
	render: () => (
		<div style={{ display: "flex", gap: 48 }}>
			<RadioGroup name="one-disabled" defaultValue="solo" label="One option">
				<Radio value="solo" label="Solo" />
				<Radio value="team" label="Team" />
				<Radio value="company" label="Company" disabled />
			</RadioGroup>
			<RadioGroup name="all-disabled" defaultValue="team" label="Whole group" disabled>
				{plans}
			</RadioGroup>
		</div>
	),
};

export const LongLabels: Story = {
	parameters: {
		docs: { description: { story: "A long label wraps beside its ring." } },
	},
	render: () => (
		<div style={{ width: 280 }}>
			<RadioGroup name="long" defaultValue="daily">
				<Radio
					value="daily"
					label="Send me a summary every morning with everything that changed the day before"
				/>
				<Radio value="weekly" label="Send one summary a week" />
				<Radio value="never" label="Never" />
			</RadioGroup>
		</div>
	),
};

export const Standalone: Story = {
	parameters: {
		docs: {
			description: {
				story:
					"Without `RadioGroup`: give each `Radio` the same `name` and wire `defaultChecked` or `checked` yourself.",
			},
		},
	},
	render: () => (
		<div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
			<Radio value="opt1" name="story-standalone" label="Option 1" defaultChecked />
			<Radio value="opt2" name="story-standalone" label="Option 2" />
		</div>
	),
};

export const DarkMode: Story = {
	globals: { theme: "dark" },
	parameters: {
		docs: { description: { story: "The states on a dark surface." } },
	},
	decorators: [
		(Story) => (
			<div style={{ background: "var(--cream-2)", padding: 16, borderRadius: 8 }}>
				<Story />
			</div>
		),
	],
	render: () => (
		<RadioGroup name="story-dark" defaultValue="active">
			<Radio value="new" label="New" />
			<Radio value="active" label="Active (selected)" />
			<Radio value="review" label="Review" />
			<Radio value="archived" label="Archived" disabled />
		</RadioGroup>
	),
};
