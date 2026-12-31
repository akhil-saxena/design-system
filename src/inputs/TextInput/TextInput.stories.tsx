import type { Meta, StoryObj } from "@storybook/react-vite";
import { Link as LinkIcon, Search } from "lucide-react";
import { TextInput } from ".";
const SRC = {
	Default: `<TextInput placeholder="Type here…" />`,
	WithValue: `<TextInput defaultValue="Acme Corp" />`,
	ErrorState: `<TextInput error defaultValue="Invalid email" />`,
	Disabled: `<TextInput disabled defaultValue="-" />`,
	WithIcon: `<TextInput icon={<Search size={14} />} placeholder="Search items…" />`,
	WithPrefix: `<TextInput prefix="$" suffix="USD" placeholder="85000" />`,
	WithUrlIcon: `<TextInput icon={<LinkIcon size={14} />} placeholder="https://acme.com/records/123" />`,
	Playground: `<TextInput placeholder="Playground" />`,
	DarkMode: `<TextInput placeholder="Default" />
<TextInput defaultValue="With value" />
<TextInput error defaultValue="Error" />
<TextInput disabled defaultValue="Disabled" />
<TextInput icon={<Search size={14} />} placeholder="With icon" />`,
};

const meta: Meta<typeof TextInput> = {
	title: "Inputs/TextInput",
	component: TextInput,
	tags: ["autodocs"],
	parameters: {
		layout: "centered",
		docs: {
			description: {
				component:
					"Single-line text field. Pass `label`, `hint` and `errorMessage` and it wires them to the input for screen readers; without a visible label, give it an `aria-label`. An `icon`, `prefix`, `suffix` or `kbd` hint sits inside the field, and pressing anywhere on the field puts the caret in it.",
			},
		},
	},
	// "aria-label" so every story inherits an accessible name: a bare field
	// with no label is an axe `label` violation, and a story is the one place
	// a component should be shown used correctly.
	args: { placeholder: "Type here…", "aria-label": "Example field" },
	decorators: [
		(Story) => (
			<div style={{ width: "100%", maxWidth: 480 }}>
				<Story />
			</div>
		),
	],
	argTypes: {
		error: {
			control: "boolean",
			description: "When true, applies error-state border color to the input or wrapper.",
		},
		icon: {
			control: false,
			description: "Leading icon rendered inside the wrapper (Lucide recommended size 14–16).",
		},
		prefix: { control: false, description: "Static text or node rendered before the input." },
		suffix: { control: false, description: "Static text or node rendered after the input." },
		kbd: {
			control: false,
			description: "Trailing keyboard-shortcut hint styled as a monospace pill.",
		},
		disabled: { control: "boolean", description: "When true, disables the input." },
		readOnly: { control: "boolean", description: "Shows the value without allowing edits." },
		label: { control: "text", description: "Visible label, wired to the input." },
		hint: { control: "text", description: "Help text under the field, announced with it." },
		errorMessage: {
			control: "text",
			description: "Error text under the field. Setting it also puts the field in the error state.",
		},
		type: {
			control: "select",
			options: ["text", "email", "password", "search", "url", "tel", "number"],
			description: "The native input type.",
		},
		placeholder: { control: "text", description: "Example shown while the field is empty." },
		"aria-label": {
			control: "text",
			description: "Accessible name, when there is no visible `label`.",
		},
		className: { control: false, description: "Extra class names for the field element." },
		style: { control: false, description: "Inline styles for the field element." },
	},
};

export default meta;

type Story = StoryObj<typeof TextInput>;

export const Default: Story = {
	parameters: { docs: { source: { code: SRC.Default } } },
};

export const WithValue: Story = {
	args: { defaultValue: "Acme Corp" },
	parameters: { docs: { source: { code: SRC.WithValue } } },
};

export const ErrorState: Story = {
	args: { error: true, defaultValue: "Invalid email" },
	parameters: { docs: { source: { code: SRC.ErrorState } } },
};

export const Disabled: Story = {
	args: { disabled: true, defaultValue: "-" },
	parameters: { docs: { source: { code: SRC.Disabled } } },
};

export const WithIcon: Story = {
	args: { icon: <Search size={14} />, placeholder: "Search items…" },
	parameters: { docs: { source: { code: SRC.WithIcon } } },
};

export const WithPrefix: Story = {
	args: { prefix: "$", suffix: "USD", placeholder: "85000" },
	parameters: { docs: { source: { code: SRC.WithPrefix } } },
};

export const WithUrlIcon: Story = {
	args: {
		icon: <LinkIcon size={14} />,
		placeholder: "https://acme.com/records/123",
	},
	parameters: { docs: { source: { code: SRC.WithUrlIcon } } },
};

export const WithLabel: Story = {
	args: {
		label: "Work email",
		hint: "We only use it to sign you in.",
		placeholder: "you@company.com",
	},
};

export const WithErrorMessage: Story = {
	args: {
		label: "Work email",
		errorMessage: "Enter an address that includes an @.",
		defaultValue: "alex.company.com",
	},
};

export const ReadOnly: Story = {
	args: { label: "Account ID", readOnly: true, defaultValue: "ACC-2048-7731" },
};

export const WithShortcut: Story = {
	args: { icon: <Search size={14} />, kbd: "⌘K", placeholder: "Search" },
};

export const DisabledWithAffix: Story = {
	args: { disabled: true, prefix: "https://", defaultValue: "example.com", label: "Website" },
};

export const DarkMode: Story = {
	globals: { theme: "dark" },
	parameters: { docs: { source: { code: SRC.DarkMode } } },
	// `render` bypasses the meta-level args, so these fields do not inherit the
	// shared aria-label — they need their own names, or every one of them is an
	// unlabelled input. Uses the `label` prop rather than aria-label so the story
	// also demonstrates the visible-label path.
	render: () => (
		<div style={{ display: "flex", flexDirection: "column", gap: 8, width: "100%", maxWidth: 400 }}>
			<TextInput label="Default" placeholder="Default" />
			<TextInput label="With value" defaultValue="With value" />
			<TextInput label="Error state" error defaultValue="Error state" />
			<TextInput label="Disabled" disabled defaultValue="Disabled" />
			<TextInput label="With icon" icon={<Search size={14} />} placeholder="With icon" />
		</div>
	),
	decorators: [
		(Story) => (
			<div
				style={{
					background: "var(--cream-2)",
					padding: 16,
					borderRadius: 8,
					width: "100%",
					boxSizing: "border-box",
				}}
			>
				<Story />
			</div>
		),
	],
};

// Story notes for the docs page, kept in one place so they read as a set.
const NOTES: Array<[{ parameters?: Record<string, unknown> }, string]> = [
	[Default, "A bare field. Use the controls to try each state."],
	[WithValue, "With a value."],
	[
		ErrorState,
		"`error` alone turns the border red, for a form that reports its errors somewhere else.",
	],
	[Disabled, "Disabled: dimmed and out of the tab order."],
	[WithIcon, "A leading icon."],
	[WithPrefix, "A prefix and a suffix around the value, for units and currencies."],
	[WithUrlIcon, "An icon that hints at the kind of value."],
	[WithLabel, "`label` and `hint`. The label is clickable and both are announced with the field."],
	[
		WithErrorMessage,
		"`errorMessage` shows under the field, marks it invalid and is announced with it.",
	],
	[
		ReadOnly,
		"Read-only: the value can be selected and copied, not edited. It sits on a tinted fill so it does not look like a field waiting for input.",
	],
	[WithShortcut, "`kbd` shows the shortcut that focuses the field."],
	[DisabledWithAffix, "Disabled with a prefix. The whole field dims, not only the text."],
	[DarkMode, "The states on a dark surface."],
];
for (const [story, note] of NOTES) {
	const docs = (story.parameters?.docs ?? {}) as Record<string, unknown>;
	story.parameters = { ...story.parameters, docs: { ...docs, description: { story: note } } };
}
