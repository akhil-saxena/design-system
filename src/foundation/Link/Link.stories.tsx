import type { Meta, StoryObj } from "@storybook/react-vite";
import { Link } from ".";
import { Text } from "../Text";

const VARIANTS = ["default", "inline", "footer", "action", "quiet"] as const;

const meta: Meta<typeof Link> = {
	title: "Foundation/Link",
	component: Link,
	tags: ["autodocs"],
	parameters: {
		layout: "padded",
		docs: {
			description: {
				component:
					'Text-style hyperlink in five variants: `inline` for links inside body copy, `default` for a neutral link, `footer` for small cross-links, `action` for a bold call such as "Sign in", and `quiet` for a link that only underlines on hover. With `as="button"` the same styles go on a `<button>` for actions handled in JavaScript; it is given `type="button"` so it never submits a form. A link with `target="_blank"` gets `rel="noopener noreferrer"` unless you set `rel` yourself.',
			},
		},
	},
	args: { children: "Sign in", href: "/signin" },
	argTypes: {
		variant: { control: "select", options: VARIANTS },
		// No colour picker: each variant's colour follows the theme and the brand.
		color: { control: false },
		as: { control: false },
		children: { control: "text", description: "The link text." },
		href: { control: "text", description: "Where the link goes." },
		className: { control: false, description: "Extra class names for the link element." },
		style: { control: false, description: "Inline styles for the link element." },
	},
};

export default meta;

type Story = StoryObj<typeof Link>;

const describe = (story: string) => ({ docs: { description: { story } } });

// alignItems keeps each link as wide as its text. Stretched across the column, the
// whole row was clickable, well past the end of the words.
const column = {
	display: "flex",
	flexDirection: "column",
	alignItems: "flex-start",
	gap: 12,
} as const;

export const Default: Story = {
	parameters: describe("Use the controls to try each variant."),
};

export const Variants: Story = {
	parameters: describe("The five variants. Hover or focus each one to see its state."),
	render: () => (
		<div style={column}>
			<Link variant="inline" href="#">
				Inline — inside body copy
			</Link>
			<Link variant="default" href="#">
				Default — neutral, accented on hover
			</Link>
			<Link variant="footer" href="#">
				Footer — small cross-link
			</Link>
			<Link variant="action" href="#">
				Action — Sign in →
			</Link>
			<Link variant="quiet" href="#">
				Quiet — underlined on hover only
			</Link>
		</div>
	),
};

export const InText: Story = {
	parameters: describe("`inline` sits inside a sentence and wraps with it."),
	render: () => (
		<Text maxWidth={360}>
			By continuing you agree to the{" "}
			<Link variant="inline" href="#">
				Terms of Service
			</Link>{" "}
			and acknowledge the{" "}
			<Link variant="inline" href="#">
				Privacy Policy, including how your data is stored
			</Link>
			.
		</Text>
	),
};

export const AsButton: Story = {
	parameters: describe(
		'`as="button"` for an action that is not navigation. It renders a real `<button type="button">`, so it works from the keyboard and never submits a surrounding form.',
	),
	render: () => (
		<div style={column}>
			<Link variant="footer" as="button" onClick={() => {}}>
				Clear filters
			</Link>
			<Link variant="action" as="button" onClick={() => {}}>
				Retry →
			</Link>
		</div>
	),
};

export const NewTab: Story = {
	parameters: describe(
		'A link that opens a new tab. `rel="noopener noreferrer"` is added for you.',
	),
	render: () => (
		<Link variant="default" href="https://example.com" target="_blank">
			Open the documentation
		</Link>
	),
};
