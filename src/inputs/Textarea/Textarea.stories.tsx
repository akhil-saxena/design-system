import type { Meta, StoryObj } from "@storybook/react-vite";
import { Textarea } from ".";
const W = 400; // consistent width for non-playground stories

const SRC = {
	Default: `<Textarea placeholder="Type a note…" rows={4} />`,
	WithValue: `<Textarea defaultValue="Strong presentation - ask follow-up about the approach used." />`,
	WithCounter: `<Textarea defaultValue="Tracking review notes." maxLength={200} />`,
	ErrorState: `<Textarea error defaultValue="Required field" />`,
	Disabled: `<Textarea disabled defaultValue="-" />`,
	Playground: `// Textarea always fills its container - set any width on the wrapper
<div style={{ maxWidth: 360, width: "100%" }}>
  <Textarea placeholder="Playground" rows={5} />
</div>`,
	DarkMode: `<Textarea placeholder="Default" rows={3} />
<Textarea defaultValue="With value content here." rows={3} />
<Textarea defaultValue="Error" error rows={3} />`,
};

const meta: Meta<typeof Textarea> = {
	title: "Inputs/Textarea",
	component: Textarea,
	tags: ["autodocs"],
	parameters: {
		layout: "centered",
		docs: {
			description: {
				component:
					"Multi-line text field. `label`, `hint` and `errorMessage` are wired to the field for screen readers. `maxLength` adds a character counter that turns red at the limit. The field fills its container and resizes vertically.",
			},
		},
	},
	// "aria-label" so every story inherits an accessible name: a bare field
	// with no label is an axe `label` violation, and a story is the one place
	// a component should be shown used correctly.
	args: { placeholder: "Type a note…", rows: 4, "aria-label": "Example field" },
	argTypes: {
		error: { control: "boolean", description: "When true, applies error-state border color." },
		disabled: { control: "boolean", description: "When true, disables the textarea." },
		maxLength: {
			control: "number",
			description: "Activates a bottom-right character counter when set.",
		},
		placeholder: { control: "text", description: "Placeholder text shown when empty." },
		rows: { control: "number", description: "Number of visible text rows." },
		readOnly: { control: "boolean", description: "Shows the value without allowing edits." },
		label: { control: "text", description: "Visible label, wired to the field." },
		hint: { control: "text", description: "Help text under the field, announced with it." },
		errorMessage: {
			control: "text",
			description: "Error text under the field. Setting it also puts the field in the error state.",
		},
		className: { control: false, description: "Extra class names for the textarea element." },
		style: { control: false, description: "Inline styles for the textarea element." },
	},
};

export default meta;
type Story = StoryObj<typeof Textarea>;

export const Default: Story = {
	parameters: { docs: { source: { code: SRC.Default } } },
	decorators: [
		(S) => (
			<div style={{ width: W, maxWidth: "calc(100vw - 64px)" }}>
				<S />
			</div>
		),
	],
};
export const WithValue: Story = {
	args: { defaultValue: "Strong presentation - ask follow-up about the approach used." },
	parameters: { docs: { source: { code: SRC.WithValue } } },
	decorators: [
		(S) => (
			<div style={{ width: W, maxWidth: "calc(100vw - 64px)" }}>
				<S />
			</div>
		),
	],
};
export const WithCounter: Story = {
	args: { defaultValue: "Tracking review notes.", maxLength: 200 },
	parameters: { docs: { source: { code: SRC.WithCounter } } },
	decorators: [
		(S) => (
			<div style={{ width: W, maxWidth: "calc(100vw - 64px)" }}>
				<S />
			</div>
		),
	],
};
export const ErrorState: Story = {
	args: { error: true, defaultValue: "Required field" },
	parameters: { docs: { source: { code: SRC.ErrorState } } },
	decorators: [
		(S) => (
			<div style={{ width: W, maxWidth: "calc(100vw - 64px)" }}>
				<S />
			</div>
		),
	],
};
export const Disabled: Story = {
	args: { disabled: true, defaultValue: "-" },
	parameters: { docs: { source: { code: SRC.Disabled } } },
	decorators: [
		(S) => (
			<div style={{ width: W, maxWidth: "calc(100vw - 64px)" }}>
				<S />
			</div>
		),
	],
};

// The same column the other stories sit in. Centred with no width, a labelled field
// shrink-wraps to its label and looks like a different, narrower component.
const inColumn = (S: () => React.ReactNode) => (
	<div style={{ width: W, maxWidth: "calc(100vw - 64px)" }}>
		<S />
	</div>
);

export const WithLabel: Story = {
	decorators: [inColumn],
	args: {
		label: "Cover note",
		hint: "A few sentences is plenty.",
		placeholder: "Why this role?",
		rows: 4,
	},
};

export const WithErrorMessage: Story = {
	decorators: [inColumn],
	args: {
		label: "Cover note",
		errorMessage: "Add a note before you send the application.",
		rows: 3,
	},
};

export const CounterAtLimit: Story = {
	decorators: [inColumn],
	args: {
		label: "Headline",
		maxLength: 40,
		defaultValue: "Exactly forty characters fit in this one",
		rows: 2,
	},
};

export const ReadOnly: Story = {
	decorators: [inColumn],
	args: { label: "Submitted note", readOnly: true, defaultValue: "Sent on 3 March.", rows: 2 },
};

export const DarkMode: Story = {
	globals: { theme: "dark" },
	parameters: { docs: { source: { code: SRC.DarkMode } } },
	decorators: [
		(Story) => (
			<div
				style={{
					background: "var(--cream-2)",
					padding: 16,
					borderRadius: 8,
					width: W + 32,
					maxWidth: "calc(100vw - 64px)",
				}}
			>
				<Story />
			</div>
		),
	],
	// `render` bypasses the meta-level args, so each field needs its own name.
	render: () => (
		<div style={{ display: "flex", flexDirection: "column", gap: 8, width: W, maxWidth: "100%" }}>
			<Textarea label="Default" placeholder="Default" rows={3} />
			<Textarea label="With value" defaultValue="With value content here." rows={3} />
			<Textarea label="Error state" defaultValue="Error state" error rows={3} />
		</div>
	),
};

// Story notes for the docs page, kept in one place so they read as a set.
const NOTES: Array<[{ parameters?: Record<string, unknown> }, string]> = [
	[Default, "A bare field. Use the controls to try each state."],
	[WithValue, "With a value."],
	[
		WithCounter,
		"`maxLength` adds a counter in the corner. The field leaves room for it, so text never runs underneath.",
	],
	[ErrorState, "`error` alone turns the border red."],
	[Disabled, "Disabled: dimmed and out of the tab order."],
	[WithLabel, "`label` and `hint`, both announced with the field."],
	[WithErrorMessage, "`errorMessage` shows under the field and marks it invalid."],
	[CounterAtLimit, "At the limit the counter turns red."],
	[ReadOnly, "Read-only: selectable, not editable, on a tinted fill."],
	[DarkMode, "The states on a dark surface."],
];
for (const [story, note] of NOTES) {
	const docs = (story.parameters?.docs ?? {}) as Record<string, unknown>;
	story.parameters = { ...story.parameters, docs: { ...docs, description: { story: note } } };
}
