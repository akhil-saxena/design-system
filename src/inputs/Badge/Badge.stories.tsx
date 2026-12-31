import type { Meta, StoryObj } from "@storybook/react-vite";
import { Badge, type BadgeTone } from ".";

const STATUS_TONES: BadgeTone[] = ["neutral", "info", "success", "warning", "error", "count"];
const JOB_TONES: BadgeTone[] = ["upcoming", "passed", "pending", "done"];

const meta: Meta<typeof Badge> = {
	title: "Inputs/Badge",
	component: Badge,
	tags: ["autodocs"],
	parameters: {
		layout: "centered",
		docs: {
			description: {
				component:
					"Small uppercase label for a status or a count. `tone` names what the badge means (`info`, `success`, `warning`, `error`, `neutral`, `count`), using the same words as AlertBanner and Toast, and the colours follow the theme and the brand. `dot` adds a leading marker in the tone's colour. For a status with three or more values that must be told apart at a glance, use StatusPill.",
			},
		},
	},
	args: { children: "Label" },
	argTypes: {
		tone: {
			control: "select",
			options: STATUS_TONES,
			description: "What the badge means. The colours follow from it.",
		},
		dot: { control: "boolean", description: "Adds a leading dot in the tone's colour." },
		// No colour control: the dot takes the tone's colour, which follows the theme
		// and the brand. `dotColor` stays as an escape hatch.
		dotColor: { control: false },
		children: { control: "text", description: "The label. It is uppercased for you." },
		className: { control: false, description: "Extra class names for the badge element." },
		style: { control: false, description: "Inline styles for the badge element." },
	},
};
export default meta;
type Story = StoryObj<typeof Badge>;

const describe = (story: string) => ({ docs: { description: { story } } });
const row = { display: "flex", gap: 8, flexWrap: "wrap" } as const;
const label = (tone: string) => tone[0]?.toUpperCase() + tone.slice(1);

const Tones_ = ({ tones, dot }: { tones: BadgeTone[]; dot?: boolean }) => (
	<div style={row}>
		{tones.map((tone) => (
			<Badge key={tone} tone={tone} dot={dot}>
				{tone === "count" ? "+3" : label(tone)}
			</Badge>
		))}
	</div>
);

export const Default: Story = {
	parameters: describe("Use the controls to try each tone, with and without the dot."),
};

export const Tones: Story = {
	parameters: describe(
		"The status tones. Switch the brand in the toolbar: under monochrome `warning` has no hue, and is told apart by a darker fill and stronger ink.",
	),
	render: () => <Tones_ tones={STATUS_TONES} />,
};

export const WithDot: Story = {
	parameters: describe(
		"`dot` adds a marker in the tone's colour, so the status does not rest on the fill alone.",
	),
	render: () => <Tones_ tones={STATUS_TONES.filter((tone) => tone !== "count")} dot />,
};

export const JobStatusTones: Story = {
	parameters: describe(
		"The original job-application states, kept for existing code. They are domain words, not design-system ones: `upcoming` is `info`, `passed` is `success`. Prefer the status tones in new code.",
	),
	render: () => <Tones_ tones={JOB_TONES} dot />,
};

export const LongLabel: Story = {
	parameters: describe(
		"A badge never wraps. Keep the label to a word or two; it holds its line beside other content.",
	),
	render: () => (
		<div style={{ ...row, width: 240, alignItems: "center" }}>
			<span>Deployment</span>
			<Badge tone="warning" dot>
				Awaiting approval
			</Badge>
		</div>
	),
};

export const DarkMode: Story = {
	globals: { theme: "dark" },
	parameters: describe("Every tone on a dark surface."),
	render: () => (
		<div style={{ background: "var(--cream-2)", padding: 16, borderRadius: 8 }}>
			<Tones_ tones={[...STATUS_TONES, ...JOB_TONES]} dot />
		</div>
	),
};
