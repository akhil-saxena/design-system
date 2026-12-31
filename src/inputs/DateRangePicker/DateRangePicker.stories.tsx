import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useState } from "react";
import { type DateRange, DateRangePicker, type DateRangePickerProps } from ".";

// A fixed month, so the stories (and their snapshots) do not change with the calendar.
const APRIL_10_TO_22: DateRange = { start: new Date(2026, 3, 10), end: new Date(2026, 3, 22) };
const APRIL_10_ONLY: DateRange = { start: new Date(2026, 3, 10), end: null };
const EMPTY: DateRange = { start: null, end: null };

const format = (d: Date | null) =>
	d ? d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "—";

/** Holds the range and prints it, so every story is a working picker. */
function Stateful({ value: initial, onChange, ...props }: DateRangePickerProps) {
	const [value, setValue] = useState<DateRange>(initial);
	useEffect(() => setValue(initial), [initial]);
	return (
		<div style={{ display: "grid", gap: 10, justifyItems: "start" }}>
			<DateRangePicker
				{...props}
				value={value}
				onChange={(next) => {
					setValue(next);
					onChange?.(next);
				}}
			/>
			<span style={{ fontFamily: "var(--mono)", fontSize: 11, color: "var(--ink-3)" }}>
				{format(value.start)} → {format(value.end)}
			</span>
		</div>
	);
}

const story = (text: string) => ({ docs: { description: { story: text } } });

const meta: Meta<typeof DateRangePicker> = {
	title: "Inputs/DateRangePicker",
	component: DateRangePicker,
	tags: ["autodocs"],
	parameters: {
		layout: "centered",
		docs: {
			description: {
				component:
					"Picks a start and an end date on one calendar. The first click sets the start, the second sets the end (the two swap if the second is earlier), and a third starts again. Between the two clicks the days up to the pointer, or up to the focused day, are previewed as the range. It is controlled: pass `value` as `{ start, end }` and `onChange`.",
			},
		},
	},
	args: { value: APRIL_10_TO_22, disablePast: false, disableFuture: false, error: false },
	argTypes: {
		value: {
			control: false,
			description: "The range: `{ start, end }`. Either can be `null` while it is being picked.",
		},
		onChange: {
			control: false,
			description: "Called with the new `{ start, end }` on every click.",
		},
		disablePast: { control: "boolean", description: "Switches off every date before today." },
		disableFuture: { control: "boolean", description: "Switches off every date after today." },
		disabled: {
			control: false,
			description: "A predicate that returns true for a date that cannot be picked.",
		},
		label: { control: "text", description: "Label above the calendar." },
		hint: { control: "text", description: "Help text under the calendar." },
		error: { control: "boolean", description: "Marks the picker invalid." },
		errorMessage: {
			control: "text",
			description: "Error text under the calendar. Setting it also marks the picker invalid.",
		},
		className: { control: false, description: "Class name added to the root element." },
		style: { control: false, description: "Inline styles for the root element." },
	},
	render: (args) => <Stateful {...args} />,
};

export default meta;
type Story = StoryObj<typeof DateRangePicker>;

export const Default: Story = {
	parameters: story("A complete range. Click any day to start a new one."),
};

export const Playground: Story = {
	args: { value: EMPTY },
	parameters: story(
		"Empty. Click a start, move the pointer to preview the range, and click an end. This story follows the real date.",
	),
};

export const StartOnly: Story = {
	args: { value: APRIL_10_ONLY },
	parameters: story(
		"Half picked: the start is set. Hover or arrow to another day to preview the range.",
	),
};

export const SingleDay: Story = {
	args: { value: { start: new Date(2026, 3, 15), end: new Date(2026, 3, 15) } },
	parameters: story("Clicking the same day twice makes a one-day range."),
};

export const WithLabelAndHint: Story = {
	args: { label: "Travel dates", hint: "Up to 30 nights." },
	parameters: story("`label` and `hint` around the calendar."),
};

export const WithError: Story = {
	args: { value: APRIL_10_ONLY, label: "Travel dates", errorMessage: "Choose a return date." },
	parameters: story("`errorMessage` under the calendar, announced when it appears."),
};

export const DisablePast: Story = {
	args: { value: EMPTY, disablePast: true },
	parameters: story(
		"`disablePast` switches off every day before today. This story follows the real date.",
	),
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
};
