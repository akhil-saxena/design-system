import type { Meta, StoryObj } from "@storybook/react";
import { Divider } from ".";

const meta: Meta<typeof Divider> = {
	title: "Foundation/Divider",
	component: Divider,
	tags: ["autodocs"],
	parameters: {
		layout: "padded",
		docs: {
			description: {
				component:
					'Hairline rule that separates content, with an optional centered label (the "OR" between OAuth and email forms). It runs horizontally or vertically, takes a spacing preset, and has dashed and amber accents. Screen readers hear it as a separator.',
			},
		},
	},
	args: { spacing: "md" },
	argTypes: {
		spacing: { control: "select", options: [undefined, "none", "sm", "md", "lg", "xl"] },
		accent: { control: "select", options: [undefined, "dashed", "amber"] },
		vertical: { control: "boolean" },
		label: { control: "text" },
		color: { control: "color" },
		className: { control: false, description: "Extra class names for the root element." },
		style: { control: false, description: "Inline styles for the root element." },
	},
};

export default meta;

type Story = StoryObj<typeof Divider>;

const describe = (story: string) => ({ docs: { description: { story } } });

const column = { display: "flex", flexDirection: "column", width: 360 } as const;
const row = { display: "flex", alignItems: "center", height: 40 } as const;

// One frame for every combination of controls. The preview used to be as tall as
// the divider itself, a pixel or two, so there was nothing to see and the canvas
// jumped whenever a control changed. The frame keeps its size, and the copy on
// either side gives the divider something to separate.
const stage = {
	display: "flex",
	flexDirection: "column",
	justifyContent: "center",
	width: 420,
	height: 160,
	color: "var(--ink-2)",
	fontSize: 14,
} as const;

function Stage({ args }: { args: React.ComponentProps<typeof Divider> }) {
	if (args.vertical) {
		return (
			<div style={stage}>
				<div style={{ display: "flex", alignItems: "center", height: 48 }}>
					<span>Drafts</span>
					<Divider {...args} />
					<span>Published</span>
				</div>
			</div>
		);
	}
	return (
		<div style={stage}>
			<span>Sign in with your work account</span>
			<Divider {...args} />
			<span>Sign in with email</span>
		</div>
	);
}

export const Default: Story = {
	parameters: describe("A single rule between two pieces of content. Try the controls below."),
	render: (args) => <Stage args={args} />,
};

export const Labeled: Story = {
	args: { label: "OR" },
	parameters: describe(
		"With `label`, the text sits between two rules. Use it between alternative ways of doing the same thing.",
	),
	render: (args) => <Stage args={args} />,
};

export const Accents: Story = {
	parameters: describe(
		"`dashed` for a softer break, `amber` for a 2px tinted rule. Both also apply to a labelled divider.",
	),
	render: () => (
		<div style={{ ...column, gap: 24 }}>
			<Divider />
			<Divider accent="dashed" />
			<Divider accent="amber" />
			<Divider accent="dashed" label="OR" />
			<Divider accent="amber" label="OR" />
		</div>
	),
};

export const Vertical: Story = {
	parameters: describe(
		"`vertical` stretches to the height of its row. The accents work here too. A label is ignored, since there is no room for one.",
	),
	render: () => (
		<div style={row}>
			<span>Plain</span>
			<Divider vertical spacing="md" />
			<span>Dashed</span>
			<Divider vertical spacing="md" accent="dashed" />
			<span>Amber</span>
			<Divider vertical spacing="md" accent="amber" />
			<span>End</span>
		</div>
	),
};

export const Spacing: Story = {
	parameters: describe(
		"`spacing` adds margin on the axis the divider separates: `sm` 8px, `md` 16px, `lg` 24px, `xl` 32px. Without it the divider adds none.",
	),
	render: () => (
		<div style={column}>
			{(["sm", "md", "lg", "xl"] as const).map((spacing) => (
				<div key={spacing}>
					<span>{spacing}</span>
					<Divider spacing={spacing} />
				</div>
			))}
			<span>end</span>
		</div>
	),
};

export const CustomColor: Story = {
	parameters: describe(
		"`color` sets the line colour in every variant. Prefer a token over a literal.",
	),
	render: () => (
		<div style={{ ...column, gap: 24 }}>
			<Divider color="var(--ink-3)" />
			<Divider color="var(--ink-3)" accent="dashed" />
			<Divider color="var(--red)" accent="amber" />
			<Divider color="var(--ink-3)" label="OR" />
		</div>
	),
};
