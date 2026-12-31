import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { TextInput } from "../TextInput";
import { ColorInput } from "./ColorInput";

const SRC = {
	Default: `<ColorInput defaultValue="#f59e0b" />`,
	WithLabel: `<ColorInput label="Primary brand color" defaultValue="#3b82f6" />`,
	InFormRow: `<form>
  <TextInput placeholder="Brand name" defaultValue="Acme" />
  <ColorInput label="Primary" defaultValue="#f59e0b" />
  <ColorInput label="Accent" defaultValue="#3b82f6" />
</form>`,
	DarkMode: `<ColorInput label="Brand color" defaultValue="#22c55e" />`,
};

const meta: Meta<typeof ColorInput> = {
	title: "Inputs/ColorInput",
	component: ColorInput,
	tags: ["autodocs"],
	globals: { backgrounds: { value: "white" } },
	parameters: {
		layout: "centered",
		backgrounds: {
			options: {
				white: { name: "white", value: "#ffffff" },
				light: { name: "light", value: "#f5f3f0" },
				dark: { name: "dark", value: "#1c1917" },
			},
		},
		docs: {
			description: {
				component:
					"A hex colour field for a form row: a swatch that follows what is typed, and a monospaced hex field. It accepts `#rrggbb`, the `#rgb` shorthand and hex without the hash, and always reports `#rrggbb`. It takes `label`, `hint` and `errorMessage` like the other fields. There is no popover: for a full picker use `ColorPicker`.",
			},
		},
	},
	decorators: [
		(Story) => (
			<div style={{ width: 280 }}>
				<Story />
			</div>
		),
	],
	argTypes: {
		value: { control: false, description: "The hex colour, when controlled." },
		onChange: {
			control: false,
			description: "Called with `#rrggbb` whenever the text resolves to a colour.",
		},
		defaultValue: { control: "text", description: "The starting hex, when uncontrolled." },
		label: { control: "text", description: "Label above the field, wired to it." },
		hint: { control: "text", description: "Help text under the field, announced with it." },
		error: {
			control: "boolean",
			description:
				"Marks the field invalid. It is also set by itself when the text cannot become a colour.",
		},
		errorMessage: {
			control: "text",
			description: "Error text under the field. Setting it also marks the field invalid.",
		},
		disabled: { control: "boolean", description: "Disables the field." },
		className: { control: false, description: "Class name added to the root element." },
		style: { control: false, description: "Inline styles for the root element." },
		"data-testid": { control: false, description: "Test id for the root element." },
	},
	args: { defaultValue: "#f59e0b", disabled: false, error: false },
	// The key remounts the field when a control changes `defaultValue`, which is read
	// only once.
	render: (args) => <ColorInput key={args.defaultValue} {...args} />,
};

const story = (text: string) => ({ docs: { description: { story: text } } });

export default meta;
type Story = StoryObj<typeof ColorInput>;

export const Default: Story = {
	parameters: story("Type a hex colour and the swatch follows. Use the controls to try each prop."),
};

export const WithLabel: Story = {
	args: { label: "Primary colour", defaultValue: "#3b82f6" },
	parameters: story("`label` above the field."),
};

export const WithHint: Story = {
	args: { label: "Link colour", hint: "Use a colour with at least 4.5:1 contrast on white." },
	parameters: story("`hint` under the field."),
};

export const WithError: Story = {
	args: {
		label: "Link colour",
		defaultValue: "#fde68a",
		errorMessage: "Too pale to read on white.",
	},
	parameters: story("`errorMessage` for a colour that is valid hex but not acceptable."),
};

export const Disabled: Story = {
	args: { label: "Brand colour", disabled: true },
	parameters: story("Disabled: dimmed and not editable."),
};

function ColorInputFormRowDemo() {
	const [primary, setPrimary] = useState<string>("#f59e0b");
	const [accent, setAccent] = useState<string>("#3b82f6");
	return (
		<div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
			{/* TextInput owns the label/id wiring now, so this row no longer needs a
			    hand-rolled <label htmlFor> — and it matches the ColorInputs below,
			    which render the same field chrome. */}
			<TextInput label="Brand name" placeholder="Acme Corp" defaultValue="Acme Corp" />
			<ColorInput label="Primary" value={primary} onChange={setPrimary} />
			<ColorInput label="Accent" value={accent} onChange={setAccent} />
			<div style={{ fontFamily: "var(--mono)", fontSize: 11, color: "var(--ink-3)" }}>
				Primary: {primary} · Accent: {accent}
			</div>
		</div>
	);
}

export const InFormRow: Story = {
	parameters: {
		docs: {
			source: { code: SRC.InFormRow },
			description: { story: "Beside a text field: same height, label and focus treatment." },
		},
	},
	render: () => <ColorInputFormRowDemo />,
};

export const DarkMode: Story = {
	globals: { theme: "dark" },
	parameters: {
		docs: { source: { code: SRC.DarkMode }, description: { story: "On a dark surface." } },
	},
	decorators: [
		(Story) => (
			<div
				style={{
					background: "var(--cream-2)",
					padding: 24,
					borderRadius: 8,
					width: "100%",
					boxSizing: "border-box",
				}}
			>
				<Story />
			</div>
		),
	],
	render: () => <ColorInput label="Brand color" defaultValue="#22c55e" />,
};
