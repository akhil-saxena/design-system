import type { Meta, StoryObj } from "@storybook/react-vite";
import { OAuthButton } from ".";
import { Card } from "../../surfaces/Card";

const story = (text: string) => ({ docs: { description: { story: text } } });

const meta: Meta<typeof OAuthButton> = {
	title: "Inputs/OAuthButton",
	component: OAuthButton,
	tags: ["autodocs"],
	parameters: {
		layout: "centered",
		docs: {
			description: {
				component:
					'A "Continue with…" button for Google, GitHub or Apple, with the provider\'s logo. It is 44px tall with a 9px radius, the same as `<Button size="lg">`, so the two stack on a sign-in form, and it fills the width of its container. It follows the theme; `dark` forces the dark look on a dark panel inside a light page. It takes every `<button>` attribute.',
			},
		},
	},
	// The 320px column is the preview's fixed width: the button fills its container.
	decorators: [
		(Story) => (
			<div style={{ width: 320 }}>
				<Story />
			</div>
		),
	],
	args: { provider: "google", dark: false, loading: false, disabled: false },
	argTypes: {
		provider: {
			control: "inline-radio",
			options: ["google", "github", "apple"],
			description: "Which provider: sets the logo and the default label.",
		},
		label: { control: "text", description: "Replaces the default “Continue with …” label." },
		loading: {
			control: "boolean",
			description: "Shows a spinner in place of the logo and disables the button.",
		},
		disabled: { control: "boolean", description: "Dims the button and stops it being pressed." },
		dark: {
			control: "boolean",
			description: "Forces the dark look. A dark theme gets it without this.",
		},
		type: {
			control: "inline-radio",
			options: ["button", "submit"],
			description: "The button type. Use `submit` inside a form.",
		},
		onClick: { control: false, description: "Called when the button is pressed." },
		className: { control: false, description: "Class name added to the button." },
		style: { control: false, description: "Inline styles for the button." },
	},
};

export default meta;

type Story = StoryObj<typeof OAuthButton>;

export const Default: Story = {
	parameters: story("Google, the default. Use the controls to try each prop."),
};

export const AllProviders: Story = {
	parameters: story("The three providers, stacked as on a sign-in form."),
	render: (args) => (
		<div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
			<OAuthButton {...args} provider="google" />
			<OAuthButton {...args} provider="github" />
			<OAuthButton {...args} provider="apple" />
		</div>
	),
};

export const CustomLabel: Story = {
	args: { label: "Sign in with Google" },
	parameters: story("`label` replaces the default wording."),
};

export const Loading: Story = {
	args: { loading: true },
	parameters: story(
		"`loading` while the provider's window is open: a spinner, and no second press.",
	),
};

export const Disabled: Story = {
	args: { disabled: true },
	parameters: story("Disabled: dimmed, and it cannot be pressed."),
};

export const ForcedDark: Story = {
	args: { dark: true },
	parameters: story("`dark` on a dark panel inside a light page."),
	decorators: [
		(Story) => (
			// Card's dark variant is dark in every theme, which is the case `dark` is for.
			<Card variant="dark">
				<Story />
			</Card>
		),
	],
	render: (args) => (
		<div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
			<OAuthButton {...args} provider="google" />
			<OAuthButton {...args} provider="github" />
		</div>
	),
};

export const Dark: Story = {
	globals: { theme: "dark" },
	parameters: story("In a dark theme the button takes the dark look by itself."),
	decorators: [
		(Story) => (
			<div style={{ background: "var(--cream-2)", padding: 16, borderRadius: 8 }}>
				<Story />
			</div>
		),
	],
	render: (args) => (
		<div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
			<OAuthButton {...args} provider="google" />
			<OAuthButton {...args} provider="github" />
			<OAuthButton {...args} provider="apple" />
		</div>
	),
};
