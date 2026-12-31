import type { Meta, StoryObj } from "@storybook/react-vite";
import { Eyebrow } from ".";
import { Heading } from "../Heading";

const meta: Meta<typeof Eyebrow> = {
	title: "Foundation/Eyebrow",
	component: Eyebrow,
	tags: ["autodocs"],
	parameters: {
		layout: "padded",
		docs: {
			description: {
				component:
					"Small monospace capitals: the overline above a headline, a section label, a caption under a figure. Write the text in normal case; the component uppercases it, so screen readers and copy-paste still get real words.",
			},
		},
	},
	args: { children: "Welcome back" },
	argTypes: {
		size: { control: "inline-radio", options: ["xs", "sm", "md"] },
		tone: { control: "select", options: [undefined, "muted", "accent"] },
		// No colour picker: `tone` follows the theme and the brand, a literal does not.
		color: { control: false },
		children: { control: "text", description: "The label text. It is uppercased for you." },
		className: { control: false, description: "Extra class names for the element." },
		style: { control: false, description: "Inline styles for the element." },
	},
};

export default meta;

type Story = StoryObj<typeof Eyebrow>;

const describe = (story: string) => ({ docs: { description: { story } } });
const column = { display: "flex", flexDirection: "column", alignItems: "flex-start" } as const;

export const Default: Story = {
	parameters: describe("Use the controls to try each size and tone."),
};

export const Sizes: Story = {
	parameters: describe("Three sizes. `xs` is for the tightest captions only."),
	render: () => (
		<div style={{ ...column, gap: 10 }}>
			<Eyebrow size="xs">Size xs</Eyebrow>
			<Eyebrow size="sm">Size sm</Eyebrow>
			<Eyebrow size="md">Size md</Eyebrow>
		</div>
	),
};

export const Tones: Story = {
	parameters: describe("`muted` is the default look; `accent` picks up the brand accent."),
	render: () => (
		<div style={{ ...column, gap: 10 }}>
			<Eyebrow>Default</Eyebrow>
			<Eyebrow tone="muted">Muted</Eyebrow>
			<Eyebrow tone="accent">Accent</Eyebrow>
		</div>
	),
};

export const AboveAHeading: Story = {
	parameters: describe("Its usual place: an overline that names the section above the headline."),
	render: () => (
		<div style={{ ...column, gap: 8 }}>
			<Eyebrow tone="accent">Release notes</Eyebrow>
			<Heading level={2} size="2xl" weight="black">
				Everything new in this version
			</Heading>
		</div>
	),
};
