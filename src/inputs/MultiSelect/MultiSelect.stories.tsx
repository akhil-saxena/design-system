import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useState } from "react";
import { MultiSelect, type MultiSelectOption, type MultiSelectProps } from ".";

const TAG_OPTIONS: MultiSelectOption[] = [
	{ value: "design", label: "Design" },
	{ value: "frontend", label: "Frontend" },
	{ value: "backend", label: "Backend" },
	{ value: "research", label: "Research" },
	{ value: "writing", label: "Writing" },
	{ value: "support", label: "Support" },
	{ value: "operations", label: "Operations" },
];
const VALUES = TAG_OPTIONS.map((o) => o.value);

/** Holds the value, so every story is a working control and every control applies. */
function Stateful({ value: initial, onChange, ...props }: MultiSelectProps) {
	const [value, setValue] = useState<string[]>(initial);
	useEffect(() => setValue(initial), [initial]);
	return (
		<div style={{ width: 320 }}>
			<MultiSelect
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

const meta: Meta<typeof MultiSelect> = {
	title: "Inputs/MultiSelect",
	component: MultiSelect,
	tags: ["autodocs"],
	parameters: {
		layout: "centered",
		docs: {
			description: {
				component:
					"Picks several options from a list. The selection shows as chips in the trigger (three, then a “+N more” chip that lists the rest), or as a one-line count with `compact`. The panel stays open while options are toggled; arrow keys, typing and Enter work, and Escape closes it. It is controlled: pass `value` and `onChange`. It takes `label`, `hint` and `errorMessage` like the other fields.",
			},
		},
	},
	args: {
		value: [],
		options: TAG_OPTIONS,
		placeholder: "Choose tags",
		compact: false,
		tone: "default",
		size: "md",
		disabled: false,
		loading: false,
		error: false,
	},
	argTypes: {
		value: {
			control: "check",
			options: VALUES,
			description: "The values of the selected options.",
		},
		onChange: { control: false, description: "Called with the whole selection after each change." },
		options: { control: false, description: "The options: `value` and `label`." },
		placeholder: {
			control: "text",
			description:
				"Shown while nothing is selected. With `compact` it is also the name before the count.",
		},
		label: { control: "text", description: "Label above the trigger, wired to it." },
		hint: { control: "text", description: "Help text under the trigger, announced with it." },
		error: { control: "boolean", description: "Marks the control invalid and outlines it in red." },
		errorMessage: {
			control: "text",
			description: "Error text under the trigger. Setting it also marks the control invalid.",
		},
		compact: {
			control: "boolean",
			description: "One line with a count in place of chips, so the height never changes.",
		},
		allSelectedLabel: {
			control: "text",
			description: "With `compact`, the text shown when every option is selected.",
		},
		tone: {
			control: "inline-radio",
			options: ["default", "solid"],
			description: "`default` is a bordered field; `solid` is an ink fill for filter bars.",
		},
		size: {
			control: "inline-radio",
			options: ["sm", "md"],
			description:
				"`md` is the height of a text field; `sm` is a single 28px row for dense filters.",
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
type Story = StoryObj<typeof MultiSelect>;

export const Default: Story = {
	parameters: story("Nothing selected. Open it, or use the controls to try each prop."),
};

export const FewSelected: Story = {
	args: { value: ["design", "frontend"] },
	parameters: story("Each selection is a chip with its own remove control."),
};

export const ManySelected: Story = {
	args: { value: ["design", "frontend", "backend", "research", "writing"] },
	parameters: story(
		"Past three, the rest collapse into a “+N more” chip that opens the full list.",
	),
};

export const WithLabelAndHint: Story = {
	args: { label: "Tags", hint: "Used to route the request.", value: ["support"] },
	parameters: story("`label` and `hint`, wired to the trigger."),
};

export const WithError: Story = {
	args: { label: "Tags", errorMessage: "Choose at least one tag." },
	parameters: story("`errorMessage` outlines the trigger in red and explains what is needed."),
};

export const Compact: Story = {
	args: { compact: true, placeholder: "Tags", value: ["design", "frontend"] },
	parameters: story("`compact` shows a count on one line, so a filter bar keeps its height."),
};

export const SolidFilter: Story = {
	args: { compact: true, tone: "solid", size: "sm", placeholder: "Tags", value: ["design"] },
	parameters: story(
		'`tone="solid"` with `compact` and `size="sm"`: a filter that reads as applied.',
	),
};

export const Loading: Story = {
	args: { loading: true, placeholder: "Open to see the loading row" },
	parameters: story("`loading` replaces the options with a loading row while they are fetched."),
};

export const Disabled: Story = {
	args: { disabled: true, value: ["design", "research"] },
	parameters: story("Disabled: dimmed, and it does not open."),
};

export const DarkMode: Story = {
	globals: { theme: "dark" },
	args: { value: ["design", "frontend", "backend", "research"] },
	parameters: story("On a dark surface."),
	decorators: [
		(Story) => (
			<div style={{ background: "var(--cream-2)", padding: 16, borderRadius: 8 }}>
				<Story />
			</div>
		),
	],
};
