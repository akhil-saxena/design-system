import type { Meta, StoryObj } from "@storybook/react-vite";
import { Heading } from ".";

const SIZES = ["2xs", "xs", "sm", "base", "md", "lg", "xl", "2xl", "3xl", "4xl"] as const;
const WEIGHTS = ["regular", "medium", "bold", "black"] as const;

const meta: Meta<typeof Heading> = {
	title: "Foundation/Heading",
	component: Heading,
	tags: ["autodocs"],
	parameters: {
		layout: "padded",
		docs: {
			description: {
				component:
					'Display heading. `level` sets the element (`h1` to `h6`) and so the document outline; `size`, `weight` and `tone` set how it looks, independently of the level. Prefer the type-scale tokens (`size="2xl"`, `weight="black"`), which the theme can restyle. A pixel `size` or numeric `weight` is still accepted for one-off display sizes.',
			},
		},
	},
	args: { children: "Job search, organized.", level: 2, size: "2xl", weight: "black" },
	argTypes: {
		level: {
			control: { type: "inline-radio" },
			options: [1, 2, 3, 4, 5, 6],
			description: "Semantic heading level: which of `h1` to `h6` is rendered.",
		},
		size: {
			control: "select",
			options: SIZES,
			description: "Type-scale token. A pixel number is also accepted.",
		},
		weight: {
			control: "inline-radio",
			options: WEIGHTS,
			description: "Weight token. A numeric weight (500 to 900) is also accepted.",
		},
		tone: {
			control: "select",
			options: [undefined, "primary", "secondary", "muted", "accent"],
		},
		// No colour picker: `tone` follows the theme and the brand, a literal does not.
		color: { control: false },
		as: { control: false },
		children: { control: "text", description: "The heading text." },
		className: { control: false, description: "Extra class names for the heading element." },
		style: { control: false, description: "Inline styles for the heading element." },
	},
};

export default meta;

type Story = StoryObj<typeof Heading>;

const describe = (story: string) => ({ docs: { description: { story } } });
const column = { display: "flex", flexDirection: "column" } as const;

export const Default: Story = {
	parameters: describe("Use the controls to try each size, weight, tone and level."),
};

export const TokenScale: Story = {
	parameters: describe("The ten sizes of the type scale, largest first."),
	render: () => (
		<div style={{ ...column, gap: 14 }}>
			{[...SIZES].reverse().map((size) => (
				<Heading key={size} level={3} size={size} weight="bold">
					{size} — Job search, organized.
				</Heading>
			))}
		</div>
	),
};

export const Weights: Story = {
	parameters: describe("The four weights at one size."),
	render: () => (
		<div style={{ ...column, gap: 12 }}>
			{WEIGHTS.map((weight) => (
				<Heading key={weight} level={3} size="xl" weight={weight}>
					{weight}
				</Heading>
			))}
		</div>
	),
};

export const Tones: Story = {
	parameters: describe(
		"`tone` names a role, not a colour, so it follows the theme and the brand. Leave it out for the default ink.",
	),
	render: () => (
		<div style={{ ...column, gap: 12 }}>
			{(["primary", "secondary", "muted", "accent"] as const).map((tone) => (
				<Heading key={tone} level={3} tone={tone} size="xl">
					{tone}
				</Heading>
			))}
		</div>
	),
};

export const LevelAndSize: Story = {
	parameters: describe(
		"Level and size are separate. Pick the level for the outline and the size for the design: here an `h2` is styled as a small kicker above an `h3` styled as the headline.",
	),
	render: () => (
		<div style={{ ...column, gap: 6 }}>
			<Heading level={2} size="xs" weight="bold" tone="muted">
				Release notes
			</Heading>
			<Heading level={3} size="2xl" weight="black">
				Everything new in this version
			</Heading>
		</div>
	),
};

export const LongText: Story = {
	parameters: describe(
		"A heading wraps inside its container; token sizes keep a readable line height.",
	),
	render: () => (
		<div style={{ width: 360 }}>
			<Heading level={2} size="2xl" weight="black">
				A longer headline that has to wrap across several lines to fit its column
			</Heading>
		</div>
	),
};

export const PixelSize: Story = {
	parameters: describe(
		"A pixel `size` with a numeric `weight`, for display sizes outside the scale. Letter spacing tightens as the size grows.",
	),
	render: () => (
		<div style={{ ...column, gap: 12 }}>
			<Heading level={1} size={72} weight={900}>
				Hero — 72px / 900
			</Heading>
			<Heading level={2} size={28} weight={700}>
				Section — 28px / 700
			</Heading>
		</div>
	),
};
