import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useState } from "react";
import { DatePicker, type DatePickerProps } from ".";

// A fixed month, so the stories (and their snapshots) do not change with the calendar.
const APRIL_22 = new Date(2026, 3, 22);
const APRIL_22_AFTERNOON = new Date(2026, 3, 22, 14, 30);
const EVENTS = [
	new Date(2026, 3, 7),
	new Date(2026, 3, 14),
	new Date(2026, 3, 21),
	new Date(2026, 3, 28),
];

/** Holds the value, so every story is a working picker and every control applies. */
function Stateful({ value: initial, onChange, ...props }: DatePickerProps) {
	const [value, setValue] = useState<Date | null>(initial);
	useEffect(() => setValue(initial), [initial]);
	return (
		<DatePicker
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

const meta: Meta<typeof DatePicker> = {
	title: "Inputs/DatePicker",
	component: DatePicker,
	tags: ["autodocs"],
	parameters: {
		layout: "centered",
		docs: {
			description: {
				component:
					'Picks a single date, with an optional time. `variant="inline"` shows the calendar in the page; `variant="popover"` shows a compact trigger that opens it, with Cancel and Apply. The grid is one tab stop: arrow keys move by day and week, Page Up and Page Down by month, Home and End to the ends of the week. Dates can be switched off with `disablePast`, `disableFuture` or a `disabled` predicate, and `events` marks days with a dot. It is controlled: pass `value` and `onChange`.',
			},
		},
	},
	args: {
		value: APRIL_22,
		variant: "inline",
		showTime: false,
		disablePast: false,
		disableFuture: false,
		error: false,
	},
	argTypes: {
		value: { control: false, description: "The selected date, or `null` for none." },
		onChange: { control: false, description: "Called with the date the user picked." },
		onMonthChange: {
			control: false,
			description: "Called with the first day of the month the user moved to.",
		},
		variant: {
			control: "inline-radio",
			options: ["inline", "popover"],
			description:
				"`inline` shows the calendar in the page; `popover` shows a trigger that opens it.",
		},
		showTime: {
			control: "boolean",
			description: "Adds an hour, minute and AM/PM row under the grid.",
		},
		disablePast: { control: "boolean", description: "Switches off every date before today." },
		disableFuture: { control: "boolean", description: "Switches off every date after today." },
		disabled: {
			control: false,
			description: "A predicate that returns true for a date that cannot be picked.",
		},
		events: { control: false, description: "Dates that get a dot under their number." },
		label: { control: "text", description: "Label above the control." },
		hint: { control: "text", description: "Help text under the control, announced with it." },
		error: { control: "boolean", description: "Marks the control invalid." },
		errorMessage: {
			control: "text",
			description: "Error text under the control. Setting it also marks it invalid.",
		},
		placeholder: {
			control: "text",
			description: "With `popover`: the trigger's text while no date is selected.",
		},
		formatLabel: {
			control: false,
			description: "With `popover`: formats the selected date shown on the trigger.",
		},
		defaultMonth: { control: false, description: "The month shown first when `value` is `null`." },
		inRange: {
			control: false,
			description: "For range pickers: returns true for a day inside the range.",
		},
		isCellSelected: {
			control: false,
			description: "For range pickers: overrides which days are drawn as selected.",
		},
		isRangeStart: {
			control: false,
			description: "For range pickers: marks the first day of the range.",
		},
		isRangeEnd: {
			control: false,
			description: "For range pickers: marks the last day of the range.",
		},
		className: {
			control: false,
			description: "Class name added to the calendar, or to the trigger.",
		},
		style: { control: false, description: "Inline styles for the calendar, or for the trigger." },
	},
	render: (args) => <Stateful {...args} />,
};

export default meta;
type Story = StoryObj<typeof DatePicker>;

export const Default: Story = {
	parameters: story("The inline calendar with a date selected."),
};

export const Playground: Story = {
	parameters: story("Use the controls to try each prop: variant, time, limits, label, error."),
};

export const WithEvents: Story = {
	args: { value: new Date(2026, 3, 15), events: EVENTS },
	parameters: story("`events` puts a dot under each of those days."),
};

export const DisablePast: Story = {
	args: { value: null, disablePast: true },
	parameters: story(
		"`disablePast` switches off every day before today. This story follows the real date.",
	),
};

export const WithTimePicker: Story = {
	args: { value: APRIL_22_AFTERNOON, showTime: true },
	parameters: story("`showTime` adds the time row. Picking another day keeps the time."),
};

export const WithLabelAndHint: Story = {
	args: { label: "Start date", hint: "The first day the offer is valid." },
	parameters: story("`label` and `hint` around the inline calendar."),
};

export const PopoverVariant: Story = {
	args: {
		variant: "popover",
		value: null,
		showTime: true,
		label: "When",
		placeholder: "Pick a date",
	},
	parameters: story(
		'`variant="popover"`: a compact trigger that opens the calendar. Cancel puts back the date it opened with.',
	),
};

export const PopoverWithValue: Story = {
	args: { variant: "popover", value: APRIL_22_AFTERNOON, showTime: true, label: "When" },
	parameters: story("The trigger shows the selected date, and the time when `showTime` is on."),
};

export const PopoverWithError: Story = {
	args: {
		variant: "popover",
		value: null,
		label: "When",
		errorMessage: "Choose a date to continue.",
	},
	parameters: story("`errorMessage` outlines the trigger in red and explains what is needed."),
};

export const DarkMode: Story = {
	globals: { theme: "dark" },
	args: { events: EVENTS },
	parameters: story("On a dark surface."),
	decorators: [
		(Story) => (
			<div style={{ background: "var(--cream-2)", padding: 16, borderRadius: 8 }}>
				<Story />
			</div>
		),
	],
};
