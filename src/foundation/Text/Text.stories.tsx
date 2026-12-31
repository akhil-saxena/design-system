import type { Meta, StoryObj } from "@storybook/react-vite";
import { Text } from ".";

const SIZES = ["2xs", "xs", "sm", "base", "md", "lg"] as const;
const WEIGHTS = ["regular", "medium", "bold", "black"] as const;
const TONES = ["primary", "secondary", "muted", "accent", "danger", "success"] as const;
const LEADINGS = ["tight", "snug", "normal", "relaxed"] as const;

const meta: Meta<typeof Text> = {
	title: "Foundation/Text",
	component: Text,
	tags: ["autodocs"],
	parameters: {
		layout: "padded",
		docs: {
			description: {
				component:
					"Body text. `variant` picks a preset (`body`, `small`, `caption`, `legal`); `size`, `weight`, `tone`, `leading` and `mono` each adjust one axis on top of it. `tone` names a role, so the colour follows the theme and the brand. Leave `tone` out and the colour can be set from your own stylesheet.",
			},
		},
	},
	args: { children: "Mark every step of your job search." },
	argTypes: {
		variant: { control: "select", options: ["body", "small", "caption", "legal"] },
		as: { control: "inline-radio", options: ["p", "span", "div"] },
		size: { control: "select", options: [undefined, ...SIZES] },
		weight: { control: "select", options: [undefined, ...WEIGHTS] },
		tone: { control: "select", options: [undefined, ...TONES] },
		leading: { control: "select", options: [undefined, ...LEADINGS] },
		mono: { control: "boolean" },
		maxWidth: { control: "number" },
		// No colour picker: `tone` follows the theme and the brand, a literal does not.
		color: { control: false },
		children: { control: "text", description: "The text." },
		className: { control: false, description: "Extra class names for the element." },
		style: { control: false, description: "Inline styles for the element." },
	},
};

export default meta;

type Story = StoryObj<typeof Text>;

const describe = (story: string) => ({ docs: { description: { story } } });
const column = { display: "flex", flexDirection: "column" } as const;
const SAMPLE = "The quick brown fox jumps over the lazy dog.";

export const Default: Story = {
	parameters: describe("Use the controls to try each preset and override."),
};

export const Variants: Story = {
	parameters: describe("The four presets."),
	render: () => (
		<div style={{ ...column, gap: 12 }}>
			<Text variant="body">Body — the default, for paragraphs.</Text>
			<Text variant="small">Small — for dense rows or supporting copy.</Text>
			<Text variant="caption">Caption — applied 3d ago to alex@example.com.</Text>
			<Text variant="legal">Legal — by continuing you agree to the Terms and Privacy Policy.</Text>
		</div>
	),
};

export const Sizes: Story = {
	parameters: describe("The six sizes of the type scale."),
	render: () => (
		<div style={{ ...column, gap: 8 }}>
			{[...SIZES].reverse().map((size) => (
				<Text key={size} size={size}>
					{size} — {SAMPLE}
				</Text>
			))}
		</div>
	),
};

export const Weights: Story = {
	parameters: describe("The four weights."),
	render: () => (
		<div style={{ ...column, gap: 8 }}>
			{WEIGHTS.map((weight) => (
				<Text key={weight} weight={weight}>
					{weight} — {SAMPLE}
				</Text>
			))}
		</div>
	),
};

export const Tones: Story = {
	parameters: describe(
		"Each tone is a role. Switch the theme and the brand in the toolbar to see them follow.",
	),
	render: () => (
		<div style={{ ...column, gap: 8 }}>
			{TONES.map((tone) => (
				<Text key={tone} tone={tone}>
					{tone} — {SAMPLE}
				</Text>
			))}
		</div>
	),
};

export const Leading: Story = {
	parameters: describe(
		"`leading` sets the line height. `normal` and `relaxed` (the default) are for paragraphs. `tight` and `snug` are the display-heading values, under and just over 1: use them for a single line that must sit close to its neighbours, not for text that wraps.",
	),
	render: () => (
		<div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 240px))", gap: 24 }}>
			{(["normal", "relaxed"] as const).map((leading) => (
				<Text key={leading} leading={leading}>
					<strong>{leading}</strong> — Long-form copy needs room between its lines to stay readable
					across several of them.
				</Text>
			))}
			{(["tight", "snug"] as const).map((leading) => (
				<Text key={leading} leading={leading}>
					<strong>{leading}</strong> — one line only.
				</Text>
			))}
		</div>
	),
};

export const Mono: Story = {
	parameters: describe("`mono` switches to the monospace family, for ids, codes and timestamps."),
	render: () => (
		<div style={{ ...column, gap: 8 }}>
			<Text mono>ORD-2048-7731</Text>
			<Text mono size="sm" tone="muted">
				2026-03-10 14:32 UTC
			</Text>
		</div>
	),
};

export const MaxWidth: Story = {
	args: {
		maxWidth: 320,
		children:
			"Caps the line length for readability. Long-form copy should not run much wider than seventy characters, which matters in empty states, marketing blurbs and legal text.",
	},
	parameters: describe("`maxWidth` caps the measure; the text wraps inside it."),
};
