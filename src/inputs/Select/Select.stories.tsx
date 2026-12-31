import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useState } from "react";
import { Select, type SelectOption, type SelectProps } from ".";

// Dots use the status tokens, so they follow the theme and the brand.
const STATUS_OPTIONS: SelectOption[] = [
	{ value: "new", label: "New", dotColor: "var(--ink-4)" },
	{ value: "active", label: "Active", dotColor: "var(--amber)" },
	{ value: "review", label: "Review", dotColor: "var(--blue)" },
	{ value: "approved", label: "Approved", dotColor: "var(--green)" },
	{ value: "archived", label: "Archived", dotColor: "var(--red)" },
];
const PRIORITY_OPTIONS: SelectOption[] = [
	{ value: "low", label: "Low" },
	{ value: "medium", label: "Medium" },
	{ value: "high", label: "High" },
	{ value: "urgent", label: "Urgent" },
];
const COUNTRY_OPTIONS: SelectOption[] = [
	"Argentina",
	"Australia",
	"Brazil",
	"Canada",
	"Denmark",
	"Egypt",
	"France",
	"Germany",
	"India",
	"Japan",
	"Kenya",
	"Mexico",
	"Netherlands",
	"Norway",
	"Portugal",
	"Spain",
	"Sweden",
	"United Kingdom of Great Britain and Northern Ireland",
	"United States",
].map((label) => ({ value: label.toLowerCase(), label }));

/** Holds the value, so every story is a working select and every control applies. */
function Stateful({ value: initial, onChange, ...props }: SelectProps) {
	const [value, setValue] = useState<string | null>(initial);
	useEffect(() => setValue(initial), [initial]);
	return (
		<div style={{ width: 260 }}>
			<Select
				{...props}
				value={value}
				onChange={(next) => {
					setValue(next);
					onChange?.(next);
				}}
			/>
		</div>
	);
}

const story = (text: string) => ({ docs: { description: { story: text } } });

const meta: Meta<typeof Select> = {
	title: "Inputs/Select",
	component: Select,
	tags: ["autodocs"],
	parameters: {
		layout: "centered",
		docs: {
			description: {
				component:
					"Picks one option from a list. The trigger opens a panel with a search field and the options; arrow keys, Home, End, typing and Enter all work, and Escape closes it. It is controlled: pass `value` and `onChange`. It takes `label`, `hint` and `errorMessage` like the other fields, and fills the width of its container.",
			},
		},
	},
	args: {
		value: null,
		options: STATUS_OPTIONS,
		placeholder: "Choose status",
		searchable: true,
		tone: "default",
		size: "md",
		disabled: false,
		loading: false,
		error: false,
	},
	argTypes: {
		value: {
			control: "select",
			options: [null, ...STATUS_OPTIONS.map((o) => o.value)],
			description: "The selected option's value, or `null` for none.",
		},
		onChange: { control: false, description: "Called with the value of the option chosen." },
		options: {
			control: false,
			description:
				"The options: `value`, `label`, and an optional `dotColor` shown before the label.",
		},
		placeholder: {
			control: "text",
			description: "Shown in the trigger while nothing is selected.",
		},
		label: { control: "text", description: "Label above the trigger, wired to it." },
		hint: { control: "text", description: "Help text under the trigger, announced with it." },
		error: { control: "boolean", description: "Marks the select invalid and outlines it in red." },
		errorMessage: {
			control: "text",
			description: "Error text under the trigger. Setting it also marks the select invalid.",
		},
		searchable: {
			control: "boolean",
			description: "Shows a search field at the top of the panel that filters the options.",
		},
		tone: {
			control: "inline-radio",
			options: ["default", "solid"],
			description: "`default` is a bordered field; `solid` is an ink fill for filter bars.",
		},
		size: {
			control: "inline-radio",
			options: ["sm", "md"],
			description: "`md` is 36px, the height of a text field; `sm` is 28px for dense rows.",
		},
		disabled: { control: "boolean", description: "Dims the trigger and stops it opening." },
		loading: {
			control: "boolean",
			description: "Shows a loading row in the panel in place of the options.",
		},
		loadingText: { control: "text", description: "The text of the loading row." },
		ariaLabel: {
			control: "text",
			description: "Accessible name, when there is no visible `label`.",
		},
		ariaLabelledBy: {
			control: false,
			description: "Id of a label element the page already renders.",
		},
		className: { control: false, description: "Class name added to the trigger button." },
		style: { control: false, description: "Inline styles for the trigger button." },
	},
	render: (args) => <Stateful {...args} />,
};
export default meta;
type Story = StoryObj<typeof Select>;

export const Default: Story = {
	parameters: story("Nothing selected. Open it, or use the controls to try each prop."),
};

export const WithDots: Story = {
	args: { value: "active" },
	parameters: story(
		"An option's `dotColor` shows before its label, in the list and in the trigger.",
	),
};

export const WithLabelAndHint: Story = {
	args: { label: "Status", hint: "Shown to everyone on the project." },
	parameters: story("`label` and `hint`, wired to the trigger."),
};

export const WithError: Story = {
	args: { label: "Status", errorMessage: "Choose a status to continue." },
	parameters: story("`errorMessage` outlines the trigger in red and explains what is needed."),
};

export const NonSearchable: Story = {
	args: { options: PRIORITY_OPTIONS, placeholder: "Pick priority", searchable: false },
	argTypes: { value: { options: [null, ...PRIORITY_OPTIONS.map((o) => o.value)] } },
	parameters: story(
		"`searchable={false}` for a short list. Typing still jumps to a matching option.",
	),
};

export const LongList: Story = {
	args: {
		options: COUNTRY_OPTIONS,
		placeholder: "Choose country",
		value: "united kingdom of great britain and northern ireland",
		label: "Country",
	},
	argTypes: { value: { control: false } },
	parameters: story(
		"A long list scrolls inside the panel and the search field stays in place. A label too long for the trigger ends in an ellipsis.",
	),
};

export const Sizes: Story = {
	parameters: story("`md` matches a text field; `sm` is for dense filter rows."),
	render: (args) => (
		<div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
			<Stateful {...args} size="md" value="active" />
			<Stateful {...args} size="sm" value="active" />
		</div>
	),
};

export const Solid: Story = {
	args: { tone: "solid", size: "sm", value: "review" },
	parameters: story('`tone="solid"` for a filter bar, where the control should read as applied.'),
};

export const Loading: Story = {
	args: { loading: true, placeholder: "Open to see the loading row" },
	parameters: story("`loading` replaces the options with a loading row while they are fetched."),
};

export const NoResults: Story = {
	name: "No results (search)",
	args: { placeholder: "Open and type “zzz”" },
	parameters: story("A search that matches nothing shows an empty row."),
};

export const Disabled: Story = {
	args: { disabled: true, value: "approved" },
	parameters: story("Disabled: dimmed, and it does not open."),
};

export const DarkMode: Story = {
	globals: { theme: "dark" },
	args: { value: "review" },
	parameters: story("On a dark surface."),
	decorators: [
		(Story) => (
			<div style={{ background: "var(--cream-2)", padding: 16, borderRadius: 8 }}>
				<Story />
			</div>
		),
	],
};
