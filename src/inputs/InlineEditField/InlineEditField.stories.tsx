import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useState } from "react";
import { InlineEditField, type InlineEditFieldProps } from ".";

/**
 * Holds the value, so every story edits for real. The 320px column is the
 * preview's fixed width, so the field has a line to sit on.
 */
function Stateful({ value: initial, onSave, ...props }: InlineEditFieldProps) {
	const [value, setValue] = useState(initial);
	useEffect(() => setValue(initial), [initial]);
	return (
		<div style={{ width: 320, font: "13px var(--font)", color: "var(--ink)" }}>
			<InlineEditField
				{...props}
				value={value}
				onSave={async (next) => {
					await onSave(next);
					setValue(next);
				}}
			/>
		</div>
	);
}

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
const story = (text: string) => ({ docs: { description: { story: text } } });

const meta: Meta<typeof InlineEditField> = {
	title: "Inputs/InlineEditField",
	tags: ["autodocs"],
	component: InlineEditField,
	parameters: {
		layout: "centered",
		docs: {
			description: {
				component:
					"Text that turns into a field when clicked, and saves when you leave it. Enter saves a single line (⌘ or Ctrl + Enter for `multiline`), Escape puts the old text back, and leaving the field saves. If `onSave` returns a promise the field is disabled while it is pending, and a rejection shows its message under the field and keeps the text for another try. At rest it inherits the type of whatever surrounds it. For a table cell that cancels on blur, use `InlineEdit`.",
			},
		},
	},
	args: {
		value: "Quarterly planning",
		ariaLabel: "Title",
		onSave: () => {},
		multiline: false,
		disabled: false,
		font: "default",
	},
	argTypes: {
		value: { control: "text", description: "The text shown." },
		onSave: {
			control: false,
			description:
				"Called with the new text. Return a promise to show the saving state; reject it to show an error.",
		},
		ariaLabel: {
			control: "text",
			description: "Accessible name for the text at rest and for the field. Required.",
		},
		multiline: { control: "boolean", description: "Edits in a textarea. ⌘ or Ctrl + Enter saves." },
		placeholder: { control: "text", description: "Shown at rest while the value is empty." },
		font: {
			control: "inline-radio",
			options: ["default", "mono", "serif"],
			description:
				"Type of the field while editing: `default` body text, `mono` small capitals for a heading, `serif` for prose.",
		},
		maxLength: { control: "number", description: "Most characters the field accepts." },
		disabled: { control: "boolean", description: "Leaves the text as text: it cannot be edited." },
		className: {
			control: false,
			description: "Class name added to the text at rest and to the field.",
		},
		style: { control: false, description: "Inline styles for the text at rest and for the field." },
	},
	render: (args) => <Stateful {...args} />,
};

export default meta;
type Story = StoryObj<typeof InlineEditField>;

export const Default: Story = {
	parameters: story("Click the text, change it, and press Enter or click away."),
};

export const Multiline: Story = {
	args: {
		value: "Long-form notes go here. They can run to several lines.",
		multiline: true,
		font: "serif",
		ariaLabel: "Notes",
	},
	parameters: story(
		"`multiline` with the `serif` face. Enter adds a line; ⌘ or Ctrl + Enter saves.",
	),
};

export const MonoHeading: Story = {
	args: { value: "SECTION HEADING", font: "mono", ariaLabel: "Heading" },
	parameters: story('`font="mono"` for a small-capitals heading.'),
};

export const Empty: Story = {
	args: { value: "", placeholder: "Add a description…", ariaLabel: "Description" },
	parameters: story("With no value, `placeholder` is what there is to click."),
};

export const Saving: Story = {
	args: { onSave: () => wait(1500), ariaLabel: "Title" },
	parameters: story(
		"`onSave` returns a promise: the field is disabled for the 1.5 seconds it takes.",
	),
};

export const SaveFails: Story = {
	args: {
		onSave: async () => {
			await wait(600);
			throw new Error("That name is already taken.");
		},
		ariaLabel: "Title",
	},
	parameters: story("`onSave` rejects: the message shows under the field and the text is kept."),
};

export const Disabled: Story = {
	args: { value: "Locked value", disabled: true, ariaLabel: "Locked" },
	parameters: story("Disabled: plain text, with no hover and no way in."),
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
