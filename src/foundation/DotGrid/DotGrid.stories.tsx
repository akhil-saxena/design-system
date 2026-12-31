import type { Meta, StoryObj } from "@storybook/react-vite";
import type { CSSProperties } from "react";
import { DotGrid } from ".";

const meta: Meta<typeof DotGrid> = {
	title: "Foundation/DotGrid",
	component: DotGrid,
	tags: ["autodocs"],
	parameters: {
		layout: "padded",
		docs: {
			description: {
				component:
					"Decorative dot pattern that fills its nearest `position: relative` ancestor. It is hidden from assistive technology and ignores the pointer, so it never gets between the user and the content above it. The dots take the surface's text colour unless you set `color`.",
			},
		},
	},
	argTypes: {
		// No colour picker: the default follows the surface, and a literal colour is right
		// in one theme and brand and wrong in the others.
		color: { control: false },
		opacity: { control: { type: "number", min: 0, max: 1, step: 0.01 } },
		tile: { control: { type: "number", min: 4, max: 64, step: 1 } },
		dotRadius: { control: { type: "number", min: 0.5, max: 4, step: 0.1 } },
		className: { control: false, description: "Extra class names for the root element." },
		style: { control: false, description: "Inline styles for the root element." },
	},
};

export default meta;

type Story = StoryObj<typeof DotGrid>;

const describe = (story: string) => ({ docs: { description: { story } } });

const panel: CSSProperties = {
	position: "relative",
	width: 480,
	maxWidth: "100%",
	height: 240,
	borderRadius: 12,
	overflow: "hidden",
	fontFamily: "var(--font)",
};
// An inverted panel: ink surface, page-coloured text. It stays dark-on-light-page
// in the light theme and flips with the theme, so the story is honest in both.
const inverted: CSSProperties = { ...panel, background: "var(--ink)", color: "var(--cream)" };
const plain: CSSProperties = { ...panel, background: "var(--cream-2)", color: "var(--ink)" };
const content: CSSProperties = { position: "relative", padding: 24 };

export const Default: Story = {
	parameters: describe(
		"On an inverted hero panel. The dots pick up the panel's text colour, so they show in both themes.",
	),
	render: (args) => (
		<div style={inverted}>
			<DotGrid {...args} />
			<div style={content}>Hero content over dots.</div>
		</div>
	),
};

export const OnALightSurface: Story = {
	parameters: describe(
		"The same component on a paper surface. No props are needed to make it visible.",
	),
	render: (args) => (
		<div style={plain}>
			<DotGrid {...args} />
			<div style={content}>Empty-state content over dots.</div>
		</div>
	),
};

export const BrandTint: Story = {
	args: { color: "var(--amber)", opacity: 0.18, tile: 14, dotRadius: 1.2 },
	parameters: describe(
		"A denser pattern in the brand accent, passed as a token so it follows the brand: amber by default, ink in monochrome.",
	),
	render: (args) => (
		<div style={inverted}>
			<DotGrid {...args} />
		</div>
	),
};

export const Density: Story = {
	parameters: describe(
		"`tile` sets the spacing and `dotRadius` the size. The radius is capped below half the tile.",
	),
	render: () => (
		<div style={{ display: "flex", gap: 12 }}>
			{[10, 18, 32].map((tile) => (
				<div key={tile} style={{ ...inverted, width: 150, height: 120 }}>
					<DotGrid tile={tile} opacity={0.2} dotRadius={tile / 12} />
					<div style={{ ...content, padding: 12, fontSize: 12 }}>tile {tile}</div>
				</div>
			))}
		</div>
	),
};
