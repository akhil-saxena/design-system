import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useState } from "react";
import { ProgressBar } from ".";
const SRC = {
	Default: "<ProgressBar value={50} />",
	Range: `// Determinate - value 0–100
<ProgressBar value={0}   label="0%"   />
<ProgressBar value={25}  label="25%"  />
<ProgressBar value={50}  label="50%"  />
<ProgressBar value={75}  label="75%"  />
<ProgressBar value={100} label="100%" />`,
	Animated: `const [v, setV] = useState(0);
useEffect(() => {
  const id = window.setInterval(() => {
    setV((prev) => (prev >= 100 ? 0 : prev + 10));
  }, 800);
  return () => window.clearInterval(id);
}, []);
return <ProgressBar value={v} label="Animated upload" />;`,
	Loading: `<ProgressBar loading label="Loading" />`,
	CustomMax: `<ProgressBar value={7} max={10} label="Step 7 of 10" />`,
	Playground: "<ProgressBar value={35} max={100} />",
	DarkMode: `<ProgressBar value={25} label="25%" />
<ProgressBar value={50} label="50%" />
<ProgressBar value={75} label="75%" />
<ProgressBar loading label="Loading" />`,
};

const meta: Meta<typeof ProgressBar> = {
	title: "Feedback/ProgressBar",
	component: ProgressBar,
	tags: ["autodocs"],
	parameters: {
		layout: "padded",
		docs: {
			description: {
				component:
					"Determinate progress indicator with an optional indeterminate loading variant; exposes `aria-valuenow` and label slot.",
			},
		},
	},
	argTypes: {
		value: {
			control: "number",
			description: "Current progress value; clamped to [0, max] internally.",
		},
		max: { control: "number", description: "Maximum value used to compute the fill percentage." },
		loading: {
			control: "boolean",
			description: "When true, renders an animated 3-dot pulse instead of a determinate fill bar.",
		},
		label: {
			control: false,
			description: "What is in progress, for screen readers. Not shown on screen.",
		},
		className: { control: false, description: "Extra class on the root element." },
		style: { control: false, description: "Inline styles for the root element." },
	},
};

export default meta;
type Story = StoryObj<typeof ProgressBar>;

/** Half done. */
export const Default: Story = {
	args: { value: 50 },
	parameters: { docs: { source: { code: SRC.Default } } },
};

/** From empty to full. */
export const Range: Story = {
	parameters: { docs: { source: { code: SRC.Range } } },
	render: () => (
		<div style={{ display: "flex", flexDirection: "column", gap: 18, maxWidth: 480 }}>
			{[0, 25, 50, 75, 100].map((v) => (
				<div key={v}>
					<div
						style={{
							fontFamily: "var(--mono)",
							fontSize: 10,
							color: "var(--ink-3)",
							letterSpacing: "0.06em",
							textTransform: "uppercase",
							marginBottom: 6,
						}}
					>
						{v}%
					</div>
					<ProgressBar value={v} label={`Progress ${v}%`} />
				</div>
			))}
		</div>
	),
};

function AnimatedDemo() {
	const [v, setV] = useState(0);
	useEffect(() => {
		const id = window.setInterval(() => {
			setV((prev) => (prev >= 100 ? 0 : prev + 10));
		}, 800);
		return () => window.clearInterval(id);
	}, []);
	return (
		<div style={{ maxWidth: 480 }}>
			<div style={{ fontSize: 13, color: "var(--ink-2)", marginBottom: 6 }}>
				10% more every 0.8 seconds
			</div>
			<ProgressBar value={v} label="Animated upload" />
		</div>
	);
}

/** A value that keeps rising. The bar eases to each new value. */
export const Animated: Story = {
	parameters: { docs: { source: { code: SRC.Animated } } },
	render: () => <AnimatedDemo />,
};

/** Three pulsing dots, for when you cannot tell how long it will take. */
export const Loading: Story = {
	parameters: { docs: { source: { code: SRC.Loading } } },
	render: () => (
		<div style={{ maxWidth: 480 }}>
			<div style={{ fontSize: 13, color: "var(--ink-2)", marginBottom: 6 }}>
				Indeterminate 3-dot pulse - for unknown-duration operations
			</div>
			<ProgressBar loading label="Loading" />
		</div>
	),
};

/** Counting to something other than 100: step 7 of 10. */
export const CustomMax: Story = {
	args: {
		value: 7,
		max: 10,
		label: "Step 7 of 10",
	},
	parameters: { docs: { source: { code: SRC.CustomMax } } },
};

/** The bar and the loading dots on a dark page. */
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
					overflowX: "auto",
					minWidth: 0,
				}}
			>
				<Story />
			</div>
		),
	],
	render: () => (
		<div style={{ display: "flex", flexDirection: "column", gap: 18, maxWidth: 480 }}>
			<ProgressBar value={25} label="25% (dark)" />
			<ProgressBar value={50} label="50% (dark)" />
			<ProgressBar value={75} label="75% (dark)" />
			<ProgressBar loading label="Loading (dark)" />
		</div>
	),
};
