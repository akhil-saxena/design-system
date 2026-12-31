import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { FilterNav } from ".";
import { SegmentedControl } from "../SegmentedControl";

const CATEGORIES = [
	{ href: "/photos", label: "All" },
	{ href: "/photos/street", label: "Street" },
	{ href: "/photos/landscape", label: "Landscape" },
	{ href: "/photos/portrait", label: "Portrait" },
];

const meta: Meta<typeof FilterNav> = {
	title: "Data Display/FilterNav",
	component: FilterNav,
	tags: ["autodocs"],
	parameters: {
		layout: "centered",
		docs: {
			description: {
				component:
					"A row of links that filters by category, each category being its own page. It looks like `SegmentedControl` but is a `<nav>` of real links, so pages can be crawled, opened in a new tab and reached with Back, and it needs no JavaScript. Use `SegmentedControl` to switch something within a page.",
			},
		},
	},
	args: { items: CATEGORIES, activeHref: "/photos/street", ariaLabel: "Photo categories" },
	argTypes: {
		activeHref: {
			control: "select",
			options: CATEGORIES.map((c) => c.href),
			description: 'Which item gets aria-current="page". Derive it from the URL.',
		},
		size: {
			control: "inline-radio",
			options: ["sm", "md", "lg"],
			description: "Matches the sizes of `SegmentedControl`.",
		},
		items: {
			control: false,
			description:
				"The links: `href`, `label` and an optional `id`. Only in-app addresses (starting with `/`, `#` or `.`) become links.",
		},
		ariaLabel: {
			control: "text",
			description: "Names the navigation for screen readers. Required, and unique on the page.",
		},
		className: { control: false, description: "Class name added to the root `<nav>`." },
	},
};

export default meta;
type Story = StoryObj<typeof FilterNav>;

/** Four categories, with the current one marked. */
export const Default: Story = {};

/**
 * The three sizes. Give each `FilterNav` on a page its own `ariaLabel`, or a screen
 * reader cannot tell them apart.
 */
export const Sizes: Story = {
	render: (args) => (
		<div style={{ display: "grid", gap: 12, justifyItems: "start" }}>
			<FilterNav {...args} size="sm" ariaLabel="Photo categories, small" />
			<FilterNav {...args} size="md" ariaLabel="Photo categories, medium" />
			<FilterNav {...args} size="lg" ariaLabel="Photo categories, large" />
		</div>
	),
};

/**
 * The two controls side by side. They share their styles, so they match in every theme;
 * one is a list of links and the other a set of radio buttons.
 */
export const BesideSegmentedControl: Story = {
	parameters: { layout: "padded" },
	render: (args) => {
		const [value, setValue] = useState("street");
		return (
			<div style={{ display: "grid", gap: 24, justifyItems: "start" }}>
				<div style={{ display: "grid", gap: 6, justifyItems: "start" }}>
					<code style={{ fontFamily: "var(--mono)", fontSize: 11, opacity: 0.7 }}>
						FilterNav — nav / a href / aria-current, zero JS
					</code>
					<FilterNav {...args} />
				</div>
				<div style={{ display: "grid", gap: 6, justifyItems: "start" }}>
					<code style={{ fontFamily: "var(--mono)", fontSize: 11, opacity: 0.7 }}>
						SegmentedControl — radiogroup / radio / aria-checked, controlled
					</code>
					<SegmentedControl
						ariaLabel="Photo categories toggle"
						value={value}
						onChange={setValue}
						options={[
							{ value: "all", label: "All" },
							{ value: "street", label: "Street" },
							{ value: "landscape", label: "Landscape" },
							{ value: "portrait", label: "Portrait" },
						]}
					/>
				</div>
			</div>
		);
	},
};

/**
 * An address that leaves the app, or could run a script, is shown as plain text
 * instead of a link.
 */
export const RejectedHrefs: Story = {
	args: {
		items: [
			{ href: "/photos", label: "All" },
			{ href: "//evil.example.com/photos", label: "Protocol relative" },
			{ href: "https://evil.example.com", label: "Absolute" },
			{ href: "/photos/street", label: "Street" },
		],
		activeHref: "/photos",
	},
};
