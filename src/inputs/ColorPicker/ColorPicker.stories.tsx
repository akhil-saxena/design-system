import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { ColorPicker } from ".";

const SRC = {
	Default: "<ColorPicker />",
	Controlled: `const [color, setColor] = useState("#3b82f6");
return <ColorPicker value={color} onChange={setColor} />;`,
	CustomPresets: `<ColorPicker
  presets={["#0ea5e9", "#10b981", "#a855f7", "#f43f5e", "#eab308"]}
/>`,
	DarkMode: `<ColorPicker defaultValue="#f97316" />`,
};

const meta: Meta<typeof ColorPicker> = {
	title: "Inputs/ColorPicker",
	component: ColorPicker,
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
					"A colour picker panel: a saturation and brightness canvas, hue and opacity bars, a hex field, preset swatches and three tonal palettes. Every part works from the keyboard (arrow keys, Shift for bigger steps, Home and End). It emits a 6-digit hex, or an 8-digit hex once opacity is below 100%. Controlled with `value` and `onChange`, or uncontrolled with `defaultValue`. Put it in a Popover to use it as a dropdown.",
			},
		},
	},
	argTypes: {
		value: { control: false, description: "Controlled hex value (e.g. '#f59e0b')." },
		onChange: { control: false, description: "Called with new hex on any color change." },
		defaultValue: { control: false, description: "Initial hex when uncontrolled." },
		presets: { control: false, description: "Custom 10-color preset palette." },
		className: { control: false, description: "Extra class names for the root element." },
		style: { control: false, description: "Inline styles for the root element." },
	},
};

export default meta;
type Story = StoryObj<typeof ColorPicker>;

const labelStyle = {
	fontFamily: "var(--mono)" as const,
	fontSize: 10,
	letterSpacing: "0.08em",
	textTransform: "uppercase" as const,
	color: "var(--ink-3)",
	marginBottom: 8,
};

export const Default: Story = {
	parameters: { docs: { source: { code: SRC.Default } } },
	render: () => <ColorPicker />,
};

function ColorPickerControlledDemo() {
	const [color, setColor] = useState<string>("#3b82f6");
	return (
		<div style={{ display: "inline-grid", gap: 16 }}>
			<ColorPicker value={color} onChange={setColor} />
			<div style={{ fontFamily: "var(--mono)", fontSize: 11, color: "var(--ink-3)" }}>
				Selected: {color}
			</div>
		</div>
	);
}

export const Controlled: Story = {
	parameters: { docs: { source: { code: SRC.Controlled } } },
	render: () => <ColorPickerControlledDemo />,
};

export const CustomPresets: Story = {
	parameters: { docs: { source: { code: SRC.CustomPresets } } },
	render: () => (
		<div>
			<div style={labelStyle}>Brand palette</div>
			<ColorPicker
				presets={[
					"#0ea5e9",
					"#10b981",
					"#a855f7",
					"#f43f5e",
					"#eab308",
					"#14b8a6",
					"#f97316",
					"#6366f1",
					"#84cc16",
					"#ec4899",
				]}
			/>
		</div>
	),
};

export const DarkMode: Story = {
	globals: { theme: "dark" },
	parameters: { docs: { source: { code: SRC.DarkMode } } },
	decorators: [
		(Story) => (
			<div
				style={{
					background: "var(--cream-2)",
					padding: 32,
					borderRadius: 8,
				}}
			>
				<Story />
			</div>
		),
	],
	render: () => <ColorPicker defaultValue="#f97316" />,
};

// Story notes for the docs page, kept in one place so they read as a set.
const NOTES: Array<[{ parameters?: Record<string, unknown> }, string]> = [
	[Default, "Uncontrolled, starting from the default colour."],
	[Controlled, "Controlled: the parent holds the hex and shows it beside the picker."],
	[
		CustomPresets,
		"`presets` replaces the swatch row with your own palette. Up to eight sit on one row; more are split over two even rows.",
	],
	[DarkMode, "On a dark surface."],
];
for (const [story, note] of NOTES) {
	const docs = (story.parameters?.docs ?? {}) as Record<string, unknown>;
	story.parameters = { ...story.parameters, docs: { ...docs, description: { story: note } } };
}
