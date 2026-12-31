import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useState } from "react";
import { RangeSlider, type RangeSliderProps } from ".";

/**
 * Holds the value, so every story is a working slider and every control applies.
 * The 320px column is the preview's fixed width: a slider fills its container.
 */
function Stateful({ value: initial, onChange, ...props }: RangeSliderProps) {
	const [value, setValue] = useState(initial);
	useEffect(() => setValue(initial), [initial]);
	return (
		<div style={{ width: 320 }}>
			<RangeSlider
				{...props}
				value={value}
				onChange={(next, e) => {
					setValue(next);
					onChange?.(next, e);
				}}
			/>
		</div>
	);
}

const story = (text: string) => ({ docs: { description: { story: text } } });
const percent = (n: number) => `${n}%`;
const dollars = (n: number) => `$${n.toLocaleString("en-US")}`;

const meta: Meta<typeof RangeSlider> = {
	title: "Inputs/RangeSlider",
	component: RangeSlider,
	tags: ["autodocs"],
	parameters: {
		layout: "centered",
		docs: {
			description: {
				component:
					'A slider for picking a number from a range when the exact figure matters less than the position. It is a real `<input type="range">`, so the arrow keys, Home and End work and it submits with a form. `label` and `valueFormat` add a header row with the name and the current value. It fills the width of its container and is controlled: pass `value` and `onChange`.',
			},
		},
	},
	args: { value: 50, min: 0, max: 100, step: 1, disabled: false, error: false },
	argTypes: {
		value: {
			control: { type: "number" },
			description: "The current value.",
		},
		onChange: {
			control: false,
			description: "Called with the new value, and the change event, on every movement.",
		},
		min: { control: "number", description: "Lowest value." },
		max: { control: "number", description: "Highest value." },
		step: { control: "number", description: "The gap between values the thumb can stop at." },
		label: { control: "text", description: "Name shown above the track, wired to the slider." },
		valueFormat: {
			control: false,
			description:
				"Formats the value shown above the track. It is also what a screen reader announces.",
		},
		ariaLabel: {
			control: "text",
			description: "Accessible name, when there is no visible `label`.",
		},
		hint: { control: "text", description: "Help text under the slider, announced with it." },
		error: { control: "boolean", description: "Marks the slider invalid and turns the fill red." },
		errorMessage: {
			control: "text",
			description: "Error text under the slider. Setting it also marks it invalid.",
		},
		disabled: { control: "boolean", description: "Greys the slider out and stops it moving." },
		className: { control: false, description: "Class name added to the root element." },
		style: { control: false, description: "Inline styles for the root element." },
	},
	render: (args) => <Stateful {...args} />,
};
export default meta;
type Story = StoryObj<typeof RangeSlider>;

export const Basic: Story = {
	args: { step: 5, ariaLabel: "Brightness" },
	parameters: story("The track alone. Give it an `ariaLabel` when there is no visible label."),
};

export const Playground: Story = {
	args: { label: "Volume", valueFormat: percent },
	parameters: story("Use the controls to try each prop: range, step, label, hint, error."),
};

export const WithLabelAndFormat: Story = {
	args: {
		value: 120000,
		min: 30000,
		max: 300000,
		step: 5000,
		label: "Budget",
		valueFormat: dollars,
	},
	parameters: story("`label` on the left and the formatted value on the right."),
};

export const FitScore: Story = {
	args: { value: 78, label: "Match threshold", valueFormat: percent },
	parameters: story("A percentage with a step of 1."),
};

export const WithHint: Story = {
	args: {
		value: 30,
		label: "Image quality",
		valueFormat: percent,
		hint: "Lower values make smaller files.",
	},
	parameters: story("`hint` under the track, announced with the slider."),
};

export const WithError: Story = {
	args: {
		value: 95,
		label: "Discount",
		valueFormat: percent,
		errorMessage: "A discount above 80% needs approval.",
	},
	parameters: story("`errorMessage` turns the fill and the thumb's edge red and explains why."),
};

export const AtMin: Story = {
	args: { value: 0, ariaLabel: "At the minimum" },
	parameters: story("At `min` the thumb sits inside the left end of the track."),
};

export const AtMax: Story = {
	args: { value: 100, ariaLabel: "At the maximum" },
	parameters: story("At `max` the thumb sits inside the right end of the track."),
};

export const Disabled: Story = {
	args: { disabled: true, label: "Locked", valueFormat: percent },
	parameters: story("Disabled: grey fill and thumb, with the label still readable."),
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
		<div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
			<Stateful value={50} onChange={() => {}} label="Volume" valueFormat={percent} />
			<Stateful
				value={120000}
				onChange={() => {}}
				min={30000}
				max={300000}
				step={5000}
				label="Budget"
				valueFormat={dollars}
			/>
			<Stateful value={50} onChange={() => {}} disabled label="Locked" valueFormat={percent} />
		</div>
	),
};
