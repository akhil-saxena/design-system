import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Toggle } from ".";

const story = (text: string) => ({ docs: { description: { story: text } } });

const meta: Meta<typeof Toggle> = {
	title: "Inputs/Toggle",
	component: Toggle,
	tags: ["autodocs"],
	parameters: {
		layout: "centered",
		docs: {
			description: {
				component:
					'An on/off switch for a setting that takes effect at once. It is a real `<input type="checkbox">` with `role="switch"`, so it works in forms and with the keyboard, and it takes `hint` and `errorMessage` like the other fields. For a choice that is submitted with a form, use `Checkbox`.',
			},
		},
	},
	argTypes: {
		label: { control: "text", description: "Text beside the switch." },
		disabled: {
			control: "boolean",
			description: "Dims the switch and takes it out of the tab order.",
		},
		checked: {
			control: "boolean",
			description: "Whether it is on, when controlled. Use with `onChange`.",
		},
		defaultChecked: { control: "boolean", description: "Whether it starts on, when uncontrolled." },
		hint: { control: "text", description: "Help text under the switch, announced with it." },
		error: {
			control: "boolean",
			description: "Marks the switch invalid and rings the track in red.",
		},
		errorMessage: {
			control: "text",
			description: "Error text under the switch. Setting it also marks it invalid.",
		},
		className: { control: false, description: "Class name added to the root `<label>`." },
		style: { control: false, description: "Inline styles for the label text." },
	},
};
export default meta;
type Story = StoryObj<typeof Toggle>;

export const Default: Story = {
	args: { label: "Email notifications" },
	parameters: story("Off. Use the controls to try each state."),
	// The key remounts the switch when the control changes `defaultChecked`, which
	// React reads only once.
	render: (args) => <Toggle key={String(args.defaultChecked)} {...args} />,
};

export const Checked: Story = {
	args: { label: "Auto-advance stage", defaultChecked: true },
	parameters: story("On."),
};

export const Disabled: Story = {
	args: { label: "Disabled", disabled: true },
	parameters: story("Disabled: dimmed and out of the tab order."),
};

export const DisabledChecked: Story = {
	args: { label: "Locked on", disabled: true, defaultChecked: true },
	parameters: story("Disabled while on."),
};

export const States: Story = {
	parameters: story("The four states side by side."),
	render: () => (
		<div style={{ display: "flex", gap: 28, flexWrap: "wrap" }}>
			<Toggle label="Default" />
			<Toggle label="Checked" defaultChecked />
			<Toggle label="Disabled" disabled />
			<Toggle label="Disabled checked" disabled defaultChecked />
		</div>
	),
};

export const Group: Story = {
	parameters: story("A list of settings, one switch a row."),
	render: () => (
		<div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
			<Toggle label="Email notifications" defaultChecked />
			<Toggle label="Dark mode" />
			<Toggle label="Auto-advance stage" defaultChecked />
		</div>
	),
};

export const WithHint: Story = {
	args: { label: "Weekly summary", hint: "Sent on Monday morning.", defaultChecked: true },
	parameters: story("`hint` under the switch, announced with it."),
};

export const WithError: Story = {
	args: { label: "Two-factor sign-in", errorMessage: "Your workspace requires this to be on." },
	parameters: story("`errorMessage` rings the track in red and explains what is needed."),
};

export const LongLabel: Story = {
	parameters: story("A long label wraps beside the switch, which stays on the first line."),
	render: () => (
		<div style={{ width: 280 }}>
			<Toggle label="Let teammates see when I am online and which document I have open" />
		</div>
	),
};

export const NoLabel: Story = {
	args: { "aria-label": "Enable row" },
	parameters: story("Without visible text, for a table row. Give it an `aria-label`."),
};

export const Controlled: Story = {
	parameters: story("Controlled: the parent holds the state and passes `onChange`."),
	render: function ControlledStory() {
		const [on, setOn] = useState(false);
		return (
			<Toggle
				label={`Currently: ${on ? "on" : "off"}`}
				checked={on}
				onChange={(e) => setOn(e.target.checked)}
			/>
		);
	},
};

export const DarkMode: Story = {
	globals: { theme: "dark" },
	parameters: story("The states on a dark surface."),
	decorators: [
		(Story) => (
			<div style={{ background: "var(--cream-2)", padding: 16, borderRadius: 8 }}>
				<Story />
			</div>
		),
	],
	render: () => (
		<div style={{ display: "flex", gap: 28, flexWrap: "wrap" }}>
			<Toggle label="Default" />
			<Toggle label="Checked" defaultChecked />
			<Toggle label="Disabled" disabled />
			<Toggle label="Disabled checked" disabled defaultChecked />
		</div>
	),
};
