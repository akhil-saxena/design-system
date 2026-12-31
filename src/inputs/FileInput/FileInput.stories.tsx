import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { FileInput, type FileInputProps } from ".";

/**
 * Lists what was picked and shows a rejection, as an application would. The 420px
 * column is the preview's fixed width: a dropzone fills its container.
 */
function Stateful({ onSelect, onError, errorMessage, ...props }: FileInputProps) {
	const [picked, setPicked] = useState<File[]>([]);
	const [rejected, setRejected] = useState<string | null>(null);
	return (
		<div style={{ width: 420, maxWidth: "calc(100vw - 64px)" }}>
			<FileInput
				{...props}
				errorMessage={errorMessage ?? rejected ?? undefined}
				onSelect={(files) => {
					setPicked(files);
					setRejected(null);
					onSelect?.(files);
				}}
				onError={(reason) => {
					setRejected(reason);
					onError?.(reason);
				}}
			/>
			{picked.length > 0 ? (
				<ul
					style={{
						margin: "12px 0 0",
						padding: 0,
						listStyle: "none",
						fontFamily: "var(--mono)",
						fontSize: 12,
						color: "var(--ink-3)",
					}}
				>
					{picked.map((file) => (
						<li key={file.name}>
							{file.name} · {Math.max(1, Math.round(file.size / 1024))} KB
						</li>
					))}
				</ul>
			) : null}
		</div>
	);
}

const story = (text: string) => ({ docs: { description: { story: text } } });

const meta: Meta<typeof FileInput> = {
	title: "Inputs/FileInput",
	component: FileInput,
	tags: ["autodocs"],
	parameters: {
		layout: "centered",
		docs: {
			description: {
				component:
					'Picks files from the device. `variant="dropzone"` is an area that takes a click or a dropped file and states what it accepts; `variant="button"` is a plain button. `accept` and `maxSizeBytes` are checked the same way for a picked and a dropped file, and a rejected file calls `onError` with a sentence you can show as `errorMessage`. It reports files through `onSelect` and keeps no list of its own.',
			},
		},
	},
	args: { variant: "dropzone", multiple: false, disabled: false, error: false },
	argTypes: {
		onSelect: { control: false, description: "Called with the accepted files." },
		onError: {
			control: false,
			description: "Called with a sentence saying why a file was rejected.",
		},
		variant: {
			control: "inline-radio",
			options: ["dropzone", "button"],
			description: "`dropzone` takes a click or a drop; `button` is a click-only button.",
		},
		accept: {
			control: "text",
			description: "Allowed types: extensions and MIME types, comma-separated (`.pdf,image/*`).",
		},
		multiple: { control: "boolean", description: "Allows more than one file." },
		maxSizeBytes: { control: "number", description: "Largest file allowed, in bytes." },
		label: { control: "text", description: "Label above the control." },
		hint: { control: "text", description: "Help text under the control." },
		error: { control: "boolean", description: "Marks the control invalid: a red dashed border." },
		errorMessage: {
			control: "text",
			description: "Error text under the control. Setting it also marks it invalid.",
		},
		disabled: { control: "boolean", description: "Dims the control and ignores clicks and drops." },
		ariaLabel: {
			control: "text",
			description: "Accessible name. Leave it out and the visible text is the name.",
		},
		children: {
			control: false,
			description: "Replaces the default content of the dropzone, or the text of the button.",
		},
		ref: { control: false, description: 'Ref to the hidden `<input type="file">`.' },
		className: { control: false, description: "Class name added to the trigger." },
		style: { control: false, description: "Inline styles for the trigger." },
	},
	render: (args) => <Stateful {...args} />,
};

export default meta;
type Story = StoryObj<typeof FileInput>;

export const Dropzone: Story = {
	parameters: story("The default: any file, no size limit. Use the controls to try each prop."),
};

export const DropzonePDFOnly: Story = {
	args: { accept: "application/pdf", maxSizeBytes: 5 * 1024 * 1024 },
	parameters: story(
		"`accept` and `maxSizeBytes` show in the dropzone, so the limits are known before a file is rejected.",
	),
};

export const Multiple: Story = {
	args: { multiple: true, accept: "image/*", maxSizeBytes: 2 * 1024 * 1024 },
	parameters: story("`multiple` takes several files in one pick or one drop."),
};

export const WithLabelAndHint: Story = {
	args: { label: "Contract", hint: "The signed copy, as a PDF.", accept: ".pdf" },
	parameters: story("`label` and `hint` around the dropzone."),
};

export const WithError: Story = {
	args: { label: "Contract", accept: ".pdf", errorMessage: "Only .pdf files are accepted." },
	parameters: story("`errorMessage` turns the dashed border red and explains the rejection."),
};

export const DropzoneWithContent: Story = {
	args: {
		children: (
			<span style={{ fontFamily: "var(--font)", fontSize: 13, color: "var(--ink)" }}>
				Drop your logo here, or click to browse
			</span>
		),
	},
	parameters: story("`children` replaces the default icon and text."),
};

export const ButtonVariant: Story = {
	args: { variant: "button" },
	parameters: story('`variant="button"` where there is no room for a dropzone.'),
};

export const Disabled: Story = {
	args: { disabled: true },
	parameters: story("Disabled: dimmed, and clicks and drops do nothing."),
};

export const DarkMode: Story = {
	globals: { theme: "dark" },
	args: { accept: ".pdf,.docx", maxSizeBytes: 5 * 1024 * 1024 },
	parameters: story("On a dark surface."),
	decorators: [
		(Story) => (
			<div style={{ background: "var(--cream-2)", padding: 16, borderRadius: 8 }}>
				<Story />
			</div>
		),
	],
};
