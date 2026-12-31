import type { Meta, StoryObj } from "@storybook/react-vite";
import { SplitHero } from ".";
import { DotGrid } from "../../foundation/DotGrid";
import { Eyebrow } from "../../foundation/Eyebrow";
import { Heading } from "../../foundation/Heading";
import { Text } from "../../foundation/Text";
import { Button } from "../../inputs/Button";
import { TextInput } from "../../inputs/TextInput";

const meta: Meta<typeof SplitHero> = {
	title: "Layout/SplitHero",
	tags: ["autodocs"],
	component: SplitHero,
	parameters: {
		layout: "fullscreen",
		docs: {
			description: {
				component:
					"Two-column page chrome for marketing / auth / onboarding surfaces. Aside | main on desktop; stacked on tablet (≤ `stackBelow`); aside hidden on mobile (≤ `hideAsideBelow`).",
			},
		},
	},
	argTypes: {
		ratio: { control: "text", description: "Widths of the two columns, side panel first." },
		stackBelow: {
			control: "number",
			description: "At this window width, in pixels, the two parts stack.",
		},
		hideAsideBelow: {
			control: "number",
			description: "At this window width, in pixels, the side panel is hidden.",
		},
		asideBackground: {
			control: "select",
			options: ["var(--ink)", "var(--cream)", "var(--cream-2)", "var(--surf-1)"],
			description: "Background of the side panel.",
		},
		mainBackground: {
			control: "select",
			options: ["var(--ink)", "var(--cream)", "var(--cream-2)", "var(--surf-1)"],
			description: "Background of the main part.",
		},
		aside: { control: false, description: "The side panel, usually a brand message." },
		main: { control: false, description: "The main part, usually a form." },
		className: { control: false, description: "Extra class on the root element." },
		style: { control: false, description: "Inline styles for the root element." },
	},
};

export default meta;

type Story = StoryObj<typeof SplitHero>;

const Aside = () => (
	<div
		style={{
			position: "relative",
			padding: 48,
			color: "var(--cream)",
			display: "flex",
			flexDirection: "column",
			justifyContent: "center",
			gap: 16,
			flex: 1,
		}}
	>
		<DotGrid />
		<div style={{ position: "relative", display: "flex", flexDirection: "column", gap: 12 }}>
			<Eyebrow style={{ color: "color-mix(in srgb, var(--amber-vivid) 70%, var(--cream))" }}>
				WELCOME BACK
			</Eyebrow>
			<Heading level={1} size="3xl" weight="black" color="var(--cream)">
				Sign in to your trail.
			</Heading>
			<Text maxWidth={360} color="color-mix(in srgb, var(--cream) 78%, transparent)">
				Pick up your job search exactly where you left off.
			</Text>
		</div>
	</div>
);

const Main = () => (
	<div style={{ display: "flex", flexDirection: "column", gap: 16, maxWidth: 360 }}>
		<Heading level={2} size="2xl" weight="bold">
			Welcome back
		</Heading>
		{/* TextInput now owns label/id wiring, so the hand-rolled Field wrapper this
		    story used to need is gone. */}
		<TextInput label="Email" placeholder="you@example.com" />
		<TextInput label="Password" type="password" />
		<Button variant="primary" size="lg">
			Sign in
		</Button>
	</div>
);

/** Two equal halves: a brand panel and a form. */
export const Default: Story = {
	args: { aside: <Aside />, main: <Main /> },
};

/** A narrower brand panel. */
export const NarrowAside: Story = {
	args: { aside: <Aside />, main: <Main />, ratio: "0.85fr 1fr" },
};
