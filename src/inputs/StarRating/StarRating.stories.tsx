import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useState } from "react";
import { StarRating, type StarRatingProps } from ".";

/** Holds the value, so every story is a working rating and every control applies. */
function Stateful({ value: initial, onChange, ...props }: StarRatingProps) {
	const [value, setValue] = useState(initial);
	useEffect(() => setValue(initial), [initial]);
	return (
		<StarRating
			{...props}
			value={value}
			onChange={(next) => {
				setValue(next);
				onChange?.(next);
			}}
		/>
	);
}

const story = (text: string) => ({ docs: { description: { story: text } } });

const meta: Meta<typeof StarRating> = {
	title: "Inputs/StarRating",
	component: StarRating,
	tags: ["autodocs"],
	parameters: {
		layout: "centered",
		docs: {
			description: {
				component:
					"A rating of one to five whole stars. Interactive, it is a radio group: hovering previews a rating, a click sets it, and the arrow keys, Home and End move it. With `readOnly` it shows a rating that cannot be changed, announced as one image (“4 out of 5 stars”). It is controlled: pass `value` and `onChange`.",
			},
		},
	},
	args: { value: 3, size: "default", readOnly: false, disabled: false, error: false },
	argTypes: {
		value: {
			control: { type: "range", min: 0, max: 5, step: 1 },
			description: "The rating, 1 to 5. 0 shows no stars filled.",
		},
		onChange: { control: false, description: "Called with the rating the user picked." },
		size: {
			control: "inline-radio",
			options: ["default", "compact"],
			description: "`default` is 24px stars; `compact` is 14px, for lists and table rows.",
		},
		label: {
			control: "text",
			description: "Accessible name: what is being rated. Not shown on screen.",
		},
		readOnly: {
			control: "boolean",
			description: "Shows the rating as one image that cannot be changed.",
		},
		disabled: { control: "boolean", description: "Dims the stars and stops all interaction." },
		hint: { control: "text", description: "Help text under the stars, announced with them." },
		error: {
			control: "boolean",
			description: "Marks the rating invalid and outlines the empty stars in red.",
		},
		errorMessage: {
			control: "text",
			description: "Error text under the stars. Setting it also marks the rating invalid.",
		},
		ref: { control: false, description: "Ref to the root element." },
		className: { control: false, description: "Class name added to the root element." },
		style: { control: false, description: "Inline styles for the root element." },
	},
	render: (args) => <Stateful {...args} />,
};
export default meta;
type Story = StoryObj<typeof StarRating>;

export const Interactive: Story = {
	args: { label: "Your rating" },
	parameters: story("Hover to preview, click to set, or use the arrow keys."),
};

export const Playground: Story = {
	args: { label: "Your rating" },
	parameters: story("Use the controls to try each prop: value, size, read-only, hint, error."),
};

export const Compact: Story = {
	args: { value: 4, size: "compact", label: "Your rating" },
	parameters: story('`size="compact"` for dense rows. Each star keeps a 24px pointer target.'),
};

export const AllValues: Story = {
	parameters: story("Every value from 0 to 5."),
	render: () => (
		<div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
			{[0, 1, 2, 3, 4, 5].map((n) => (
				<div key={n} style={{ display: "flex", alignItems: "center", gap: 16 }}>
					<span
						style={{ fontFamily: "var(--mono)", fontSize: 11, color: "var(--ink-3)", width: 20 }}
					>
						{n}
					</span>
					<StarRating value={n} readOnly label="Rating" />
				</div>
			))}
		</div>
	),
};

export const ReadOnly: Story = {
	parameters: story(
		"`readOnly` shows a rating without controls. A screen reader hears “Hotel: 4 out of 5 stars”.",
	),
	render: () => (
		<div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
			<StarRating value={4} readOnly label="Hotel" />
			<StarRating value={3} size="compact" readOnly label="Restaurant" />
		</div>
	),
};

export const WithHint: Story = {
	args: { value: 0, label: "Your rating", hint: "Tap a star to rate your stay." },
	parameters: story("`hint` under the stars, announced with the group."),
};

export const WithError: Story = {
	args: { value: 0, label: "Your rating", errorMessage: "Choose a rating to continue." },
	parameters: story("`errorMessage` outlines the empty stars in red and explains what is needed."),
};

export const Disabled: Story = {
	args: { disabled: true, label: "Your rating" },
	parameters: story("Disabled: dimmed, and nothing responds."),
};

export const DarkMode: Story = {
	globals: { theme: "dark" },
	parameters: story("On a dark surface. The empty stars keep a visible outline."),
	decorators: [
		(Story) => (
			<div style={{ background: "var(--cream-2)", padding: 16, borderRadius: 8 }}>
				<Story />
			</div>
		),
	],
	render: () => (
		<div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
			<Stateful value={3} label="Your rating" />
			<Stateful value={4} size="compact" label="Your rating" />
			<StarRating value={2} readOnly label="Hotel" />
			<StarRating value={3} disabled label="Locked" />
		</div>
	),
};
