import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { InlineAddRow, type InlineAddRowProps } from "./index";

/**
 * Lists what was added, as the screen around the row would. The 360px column is
 * the preview's fixed width: the row fills its container.
 */
function WithList({ onSave, ...props }: InlineAddRowProps) {
	const [items, setItems] = useState<string[]>([]);
	return (
		<div style={{ width: 360, maxWidth: "calc(100vw - 64px)", display: "grid", gap: 8 }}>
			{items.map((item) => (
				<div
					key={item}
					style={{
						font: "13px var(--font)",
						color: "var(--ink)",
						padding: "10px",
						border: "1px solid var(--rule)",
						borderRadius: "var(--radius-sm)",
					}}
				>
					{item}
				</div>
			))}
			<InlineAddRow
				{...props}
				onSave={(value) => {
					setItems((prev) => (prev.includes(value) ? prev : [...prev, value]));
					onSave(value);
				}}
			/>
		</div>
	);
}

const story = (text: string) => ({ docs: { description: { story: text } } });

const meta: Meta<typeof InlineAddRow> = {
	title: "Inputs/InlineAddRow",
	tags: ["autodocs"],
	component: InlineAddRow,
	parameters: {
		layout: "centered",
		docs: {
			description: {
				component:
					"A dashed “add” row that opens into a text field, for adding a question, a note or a person without a form. Enter saves the trimmed text and leaves the field open for the next item. Escape closes it and discards the text. Leaving the field closes it when it is empty, and keeps the text when it is not.",
			},
		},
	},
	args: { placeholder: "Add a question…", onSave: () => {}, disabled: false },
	argTypes: {
		placeholder: {
			control: "text",
			description: "Text of the dashed row, and the placeholder of the field it opens.",
		},
		onSave: { control: false, description: "Called with the trimmed text on Enter." },
		kbdHint: { control: "text", description: "Keyboard hint at the right edge of the open field." },
		maxLength: { control: "number", description: "Most characters the field accepts." },
		disabled: { control: "boolean", description: "Dims the row and stops it opening." },
		className: { control: false, description: "Class name added to the root element." },
		style: { control: false, description: "Inline styles for the root element." },
	},
	render: (args) => <WithList {...args} />,
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	parameters: story(
		"Click the row, type, and press Enter. Each item is added above and the field stays open.",
	),
};

export const NoteRow: Story = {
	args: { placeholder: "Add a note…", kbdHint: "Enter ↵" },
	parameters: story("A custom `kbdHint`."),
};

export const PersonRow: Story = {
	args: { placeholder: "Add a person…", maxLength: 40 },
	parameters: story("`maxLength` caps what can be typed."),
};

export const Disabled: Story = {
	args: { disabled: true },
	parameters: story("Disabled: dimmed, and it does not open."),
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
