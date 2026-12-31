import type { Meta, StoryObj } from "@storybook/react-vite";
import { Chip, type ChipTone } from ".";
import { Check, Search } from "../../icons";

const TONES: ChipTone[] = ["neutral", "success", "error", "info", "accent"];

const meta: Meta<typeof Chip> = {
	title: "Inputs/Chip",
	component: Chip,
	tags: ["autodocs"],
	parameters: {
		layout: "centered",
		docs: {
			description: {
				component:
					'Compact inline tag for filters, skills and selections. `tone` names what it means and the colours follow the theme and the brand. Pass `onRemove` to add a remove button; it is named after the chip ("Remove React") so a row of chips is not a row of buttons all called "Remove".',
			},
		},
	},
	args: { children: "Tag" },
	argTypes: {
		tone: {
			control: "select",
			options: TONES,
			description: "What the chip means. The colours follow from it.",
		},
		onRemove: {
			control: false,
			description: "When provided, the chip gets a remove button that calls this.",
		},
		icon: { control: false, description: "Optional leading icon. Size it 10 to 11 pixels." },
		children: { control: "text", description: "The chip label." },
		className: { control: false, description: "Extra class names for the chip element." },
		style: { control: false, description: "Inline styles for the chip element." },
	},
};
export default meta;
type Story = StoryObj<typeof Chip>;

const describe = (story: string) => ({ docs: { description: { story } } });
const row = { display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" } as const;
const label = (tone: string) => tone[0]?.toUpperCase() + tone.slice(1);

export const Default: Story = {
	parameters: describe("Use the controls to try each tone."),
};

export const Tones: Story = {
	parameters: describe(
		"The five tones. `accent` takes the brand accent: amber by default, ink under monochrome.",
	),
	render: () => (
		<div style={row}>
			{TONES.map((tone) => (
				<Chip key={tone} tone={tone}>
					{label(tone)}
				</Chip>
			))}
		</div>
	),
};

export const Removable: Story = {
	parameters: describe(
		"With `onRemove`, each chip gets a remove button with a 24px hit area, named after the chip.",
	),
	render: () => (
		<div style={row}>
			{(["React", "TypeScript", "Kubernetes", "Go"] as const).map((skill, i) => (
				<Chip key={skill} tone={TONES[i]} onRemove={() => {}}>
					{skill}
				</Chip>
			))}
		</div>
	),
};

export const WithIcon: Story = {
	parameters: describe("`icon` adds a leading glyph that takes the chip's text colour."),
	render: () => (
		<div style={row}>
			<Chip tone="success" icon={<Check size={11} />}>
				Verified
			</Chip>
			<Chip icon={<Search size={11} />} onRemove={() => {}}>
				design systems
			</Chip>
		</div>
	),
};

export const Wrapping: Story = {
	parameters: describe("Chips never break inside; a row of them wraps as a whole."),
	render: () => (
		<div style={{ ...row, width: 260 }}>
			{["Accessibility", "Design tokens", "React", "Type scale", "Dark mode", "Motion"].map((t) => (
				<Chip key={t} onRemove={() => {}}>
					{t}
				</Chip>
			))}
		</div>
	),
};

export const DarkMode: Story = {
	globals: { theme: "dark" },
	parameters: describe("Every tone on a dark surface."),
	render: () => (
		<div style={{ ...row, background: "var(--cream-2)", padding: 16, borderRadius: 8 }}>
			{TONES.map((tone) => (
				<Chip key={tone} tone={tone} onRemove={() => {}}>
					{label(tone)}
				</Chip>
			))}
		</div>
	),
};
