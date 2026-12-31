import type { Meta, StoryObj } from "@storybook/react-vite";
import { Plus, Trash2, X } from "lucide-react";
import { Button } from ".";
const meta: Meta<typeof Button> = {
	title: "Inputs/Button",
	component: Button,
	tags: ["autodocs"],
	parameters: {
		layout: "centered",
		docs: {
			description: {
				component:
					"Primary action element. Pick one `primary` per surface as the main CTA; pair with `secondary` or `ghost` for adjacent actions; reserve `danger` for destructive operations.",
			},
		},
	},
	args: { children: "Click me" },
	argTypes: {
		variant: {
			control: "select",
			options: ["primary", "secondary", "ghost", "danger"],
			description:
				"Visual variant - primary for main CTA, secondary for second-priority, ghost for tertiary, danger for destructive actions.",
		},
		size: {
			control: "select",
			options: ["xs", "sm", "md", "lg"],
			description: "Size token; most contexts use md.",
		},
		loading: {
			control: "boolean",
			description: "When true, replaces the icon with a spinner and disables interaction.",
		},
		disabled: { control: "boolean", description: "When true, disables the button." },
		icon: { control: false, description: "Optional icon rendered before the label." },
		children: { control: "text", description: "The button label." },
		as: { control: false },
		className: { control: false, description: "Extra class names for the button element." },
		style: { control: false, description: "Inline styles for the button element." },
	},
};

export default meta;

type Story = StoryObj<typeof Button>;

export const Default: Story = {
	parameters: {
		docs: {
			description: {
				story: "Default state - `primary` variant at `md` size with text-only label.",
			},
		},
	},
};

export const Variants: Story = {
	render: () => (
		<div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
			<Button variant="primary">Primary</Button>
			<Button variant="secondary">Secondary</Button>
			<Button variant="ghost">Ghost</Button>
			<Button variant="danger">Danger</Button>
		</div>
	),
	parameters: {
		docs: {
			description: {
				story:
					"All four variants side-by-side. `primary` is the filled call to action in the brand accent; `secondary` is the outlined alternative; `ghost` carries text-only weight; `danger` flags destructive actions.",
			},
		},
	},
};

export const Sizes: Story = {
	render: () => (
		<div style={{ display: "flex", gap: 8, alignItems: "center" }}>
			<Button size="xs">Extra Small</Button>
			<Button size="sm">Small</Button>
			<Button size="md">Medium</Button>
			<Button size="lg">Large</Button>
		</div>
	),
	parameters: {
		docs: {
			description: {
				story:
					"Four size tokens. Most contexts use `md`. Use `xs`/`sm` inside dense rows or chip-adjacent UI; `lg` for hero CTAs.",
			},
		},
	},
};

export const Disabled: Story = {
	render: () => (
		<div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
			<Button disabled>Primary</Button>
			<Button disabled variant="secondary">
				Secondary
			</Button>
			<Button disabled variant="ghost">
				Ghost
			</Button>
			<Button disabled variant="danger">
				Danger
			</Button>
		</div>
	),
	parameters: {
		docs: {
			description: {
				story: "Disabled buttons block both pointer and keyboard input and reduce visual contrast.",
			},
		},
	},
};

export const Loading: Story = {
	render: () => (
		<div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
			<Button loading>Saving</Button>
			<Button loading icon={<Plus size={13} />}>
				Add item
			</Button>
			<Button loading variant="secondary">
				Loading
			</Button>
			<Button loading variant="danger" size="sm">
				Deleting
			</Button>
		</div>
	),
	parameters: {
		docs: {
			description: {
				story:
					"Loading shows a spinner, sets `aria-busy` and blocks interaction. The label stays, so the button keeps its accessible name. The spinner takes the icon's place: a button with an icon keeps its size exactly, and one without grows only by the spinner's width.",
			},
		},
	},
};

export const WithIcon: Story = {
	render: () => (
		<div style={{ display: "flex", gap: 8 }}>
			<Button variant="primary" icon={<Plus size={13} />}>
				Add item
			</Button>
			<Button variant="ghost" icon={<X size={13} />}>
				Cancel
			</Button>
			<Button variant="danger" icon={<Trash2 size={13} />}>
				Delete
			</Button>
		</div>
	),
	parameters: {
		docs: {
			description: {
				story:
					"Pass an `icon` ReactNode to render before the label. Use 13–14px sizing for `md` buttons; the icon inherits `currentColor` so it follows the variant.",
			},
		},
	},
};

export const DarkMode: Story = {
	globals: { theme: "dark" },
	render: () => (
		<div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
			<Button variant="primary">Primary</Button>
			<Button variant="secondary">Secondary</Button>
			<Button variant="ghost">Ghost</Button>
			<Button variant="danger">Danger</Button>
		</div>
	),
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
	parameters: {
		docs: {
			description: {
				story:
					"Same gallery rendered with `theme: dark`. Confirms the dark-mode token wiring: surfaces separate from the page and the primary label stays legible.",
			},
		},
	},
};

/**
 * D-5 — the control with a button's visual contract and a link's semantic one.
 *
 * The pair below is the case that produced the finding: a site's two hero calls
 * to action, a filled primary and an outlined secondary, both of which NAVIGATE.
 * Before `as` they could only ship as text links, because `Button` was always a
 * `<button>` and re-implementing the fill in app CSS is what a design system
 * exists to prevent.
 *
 * The third control is the part worth reading closely. `disabled` is a button
 * attribute and an anchor has none, so it is not forwarded — the anchor gets
 * `aria-disabled="true"`, loses its `href`, leaves the tab order and does not
 * fire `onClick`. It looks disabled because primitives.css matches
 * `[aria-disabled="true"]` next to `:disabled`, and it *is* disabled because it
 * has nowhere to go.
 */
export const AsAnchor: Story = {
	render: () => (
		<div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
			<Button as="a" href="#work" variant="primary">
				See the work
			</Button>
			<Button as="a" href="#photos" variant="secondary">
				Photographs
			</Button>
			<Button as="a" href="#gone" variant="secondary" disabled>
				Unavailable
			</Button>
		</div>
	),
	parameters: {
		docs: {
			description: {
				story:
					'`as` renders the Button as any element, mirroring `Link`. Use `as="a"` when the control looks like a button and navigates. `type` is suppressed on a non-button (there it would mean a MIME type), `disabled` is translated to `aria-disabled` plus href removal, and `loading`\'s `aria-busy` carries across unchanged.',
			},
		},
	},
};
