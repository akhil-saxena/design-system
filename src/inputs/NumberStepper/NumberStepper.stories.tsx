import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useState } from "react";
import { NumberStepper, type NumberStepperProps } from ".";

/** Holds the value, so every story is a working stepper and every control applies. */
function Stateful({ value: initial, onChange, ...props }: NumberStepperProps) {
	const [value, setValue] = useState(initial);
	useEffect(() => setValue(initial), [initial]);
	return (
		<NumberStepper
			{...props}
			value={value}
			onChange={(next) => {
				setValue(next);
				onChange?.(next);
			}}
		/>
	);
}

const story = (text: string) => ({ docs: { description: { story: text } } });
const percent = (n: number) => `${n}%`;
const dollars = (n: number) => `$${n.toLocaleString("en-US")}`;

const meta: Meta<typeof NumberStepper> = {
	title: "Inputs/NumberStepper",
	component: NumberStepper,
	tags: ["autodocs"],
	parameters: {
		layout: "centered",
		docs: {
			description: {
				component:
					"A number field with − and + buttons. Type a value, or step it with the buttons or the up and down arrow keys; it is clamped to `min` and `max` when you leave the field. `formatFn` formats the number while the field is not being edited (a percentage, a currency), and `prefix` and `suffix` add a unit beside it. It is controlled: pass `value` and `onChange`.",
			},
		},
	},
	args: { value: 5, step: 1, disabled: false, error: false },
	argTypes: {
		value: { control: "number", description: "The number shown." },
		onChange: {
			control: false,
			description: "Called with the new number after a step or an edit, already clamped.",
		},
		min: { control: "number", description: "Lowest value allowed. The − button disables at it." },
		max: { control: "number", description: "Highest value allowed. The + button disables at it." },
		step: {
			control: "number",
			description: "How much one press of a button or arrow key changes it.",
		},
		prefix: {
			control: "text",
			description: "Shown before the number, for example a currency sign.",
		},
		suffix: { control: "text", description: "Shown after the number, for example a unit." },
		formatFn: {
			control: false,
			description:
				"Formats the number while the field is not focused. The raw number shows while editing.",
		},
		label: { control: "text", description: "Label above the control, wired to the field." },
		ariaLabel: {
			control: "text",
			description: "Accessible name, when there is no visible `label`.",
		},
		hint: { control: "text", description: "Help text under the control, announced with it." },
		error: { control: "boolean", description: "Marks the control invalid and outlines it in red." },
		errorMessage: {
			control: "text",
			description: "Error text under the control. Setting it also marks it invalid.",
		},
		disabled: { control: "boolean", description: "Dims the control and stops all interaction." },
		className: { control: false, description: "Class name added to the root element." },
		style: {
			control: false,
			description: "Inline styles for the root element, for example a width.",
		},
	},
	render: (args) => <Stateful {...args} />,
};
export default meta;
type Story = StoryObj<typeof NumberStepper>;

export const Basic: Story = {
	args: { ariaLabel: "Quantity" },
	parameters: story("A plain count."),
};

export const Playground: Story = {
	args: { value: 10, ariaLabel: "Quantity" },
	parameters: story("Use the controls to try each prop: limits, step, unit, label, error."),
};

export const WithLabelAndHint: Story = {
	args: { label: "Guests", hint: "Up to 12 a booking.", min: 1, max: 12, value: 2 },
	parameters: story("`label` and `hint`, wired to the field."),
};

export const Percentage: Story = {
	args: { value: 50, min: 0, max: 100, step: 5, formatFn: percent, ariaLabel: "Discount" },
	parameters: story(
		"`formatFn` adds the percent sign. Focus the field and it shows the bare number.",
	),
};

export const Days: Story = {
	args: { value: 14, min: 0, suffix: "days", ariaLabel: "Trial length" },
	parameters: story("`suffix` puts a unit after the number."),
};

export const Salary: Story = {
	args: { value: 120000, min: 0, step: 1000, formatFn: dollars, ariaLabel: "Salary" },
	parameters: story("A large number with a currency format. The control widens to fit it."),
};

export const Decimal: Story = {
	args: { value: 1.5, min: 0, max: 5, step: 0.1, suffix: "×", ariaLabel: "Playback speed" },
	parameters: story(
		"A fractional `step`. Steps stay exact (1.5, 1.6, 1.7), with no rounding drift.",
	),
};

export const AtMin: Story = {
	args: { value: 0, min: 0, max: 100, ariaLabel: "Quantity" },
	parameters: story("At `min` the − button is disabled."),
};

export const AtMax: Story = {
	args: { value: 100, min: 0, max: 100, ariaLabel: "Quantity" },
	parameters: story("At `max` the + button is disabled."),
};

export const WithError: Story = {
	args: { label: "Seats", value: 0, min: 0, errorMessage: "Add at least one seat." },
	parameters: story("`errorMessage` outlines the control in red and explains what is needed."),
};

export const Disabled: Story = {
	args: { value: 42, disabled: true, ariaLabel: "Quantity" },
	parameters: story("Disabled: dimmed as a whole, and nothing responds."),
};

export const DarkMode: Story = {
	globals: { theme: "dark" },
	parameters: story("On a dark surface."),
	decorators: [
		(Story) => (
			<div style={{ background: "var(--cream-2)", padding: 16, borderRadius: 8 }}>
				<Story />
			</div>
		),
	],
	render: () => (
		<div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 14 }}>
			<Stateful value={5} onChange={() => {}} ariaLabel="Quantity" />
			<Stateful
				value={50}
				onChange={() => {}}
				min={0}
				max={100}
				step={5}
				formatFn={percent}
				ariaLabel="Discount"
			/>
			<Stateful value={0} onChange={() => {}} min={0} errorMessage="Add at least one seat." />
			<Stateful value={42} onChange={() => {}} disabled ariaLabel="Locked" />
		</div>
	),
};
