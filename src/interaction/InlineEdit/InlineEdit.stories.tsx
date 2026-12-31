import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { InlineEdit } from ".";
const meta: Meta<typeof InlineEdit> = {
	title: "Interaction/InlineEdit",
	component: InlineEdit,
	tags: ["autodocs"],
	parameters: {
		layout: "centered",
		docs: {
			description: {
				component:
					"Click-to-edit text field with optimistic save and error recovery (DS-77). Click or press Space/Enter to enter edit mode. Enter commits, Escape cancels. Blur always reverts. Supports async `onSave` - a rejected Promise surfaces an inline error.",
			},
		},
	},
	argTypes: {
		value: { control: "text", description: "The saved text." },
		placeholder: { control: "text", description: "Shown when there is no text yet." },
		disabled: { control: "boolean", description: "Turns editing off." },
		multiline: {
			control: "boolean",
			description: "Edits in a taller field that accepts several lines.",
		},
	},
};

export default meta;
type Story = StoryObj<typeof InlineEdit>;

function InlineEditDemo({ multiline = false }: { multiline?: boolean }) {
	const [value, setValue] = useState(
		multiline ? "Edit this text.\nIt supports multiple lines." : "Click to edit this title",
	);
	return (
		<InlineEdit
			value={value}
			multiline={multiline}
			onSave={(v) => setValue(v)}
			placeholder="Enter value…"
		/>
	);
}

/** Click the text to edit it. Enter saves, Escape or clicking away cancels. */
export const Default: Story = {
	render: () => <InlineEditDemo />,
};

/** A longer text. Shift and Enter adds a line, Enter saves. */
export const Multiline: Story = {
	render: () => <InlineEditDemo multiline />,
};

function AsyncSaveDemo() {
	const [value, setValue] = useState("Async save - takes 1s");
	return (
		<InlineEdit
			value={value}
			onSave={(v) =>
				new Promise((resolve) => {
					setTimeout(() => {
						setValue(v);
						resolve();
					}, 1000);
				})
			}
		/>
	);
}

/** The field locks while the save is running. */
export const AsyncSave: Story = {
	name: "Async save (1s delay)",
	render: () => <AsyncSaveDemo />,
};

function ErrorDemo() {
	const [value, setValue] = useState("Try saving - it will fail");
	return (
		<InlineEdit
			value={value}
			onSave={() =>
				new Promise((_, reject) => {
					setTimeout(() => reject(new Error("Network error - save failed")), 800);
				})
			}
			placeholder="Enter value…"
		/>
	);
}

/** The save fails: the message appears and your text is kept so you can try again. */
export const SaveError: Story = {
	name: "Save error (always fails)",
	render: () => <ErrorDemo />,
};

/** Shown as text and cannot be edited. */
export const Disabled: Story = {
	render: () => <InlineEdit value="Read-only value" onSave={() => {}} disabled />,
};

/** On a dark page. */
export const DarkMode: Story = {
	globals: { theme: "dark" },
	decorators: [
		(Story) => (
			<div
				style={{
					background: "var(--cream-2)",
					padding: 32,
					borderRadius: 8,
					overflowX: "auto",
					minWidth: 0,
				}}
			>
				<Story />
			</div>
		),
	],
	render: () => <InlineEditDemo />,
};
