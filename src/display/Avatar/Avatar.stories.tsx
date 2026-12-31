import type { Meta, StoryObj } from "@storybook/react-vite";
import { Avatar, type AvatarPresencePosition, AvatarStack } from ".";
import { storyAvatar } from "../../_internals/storyImage";
const SRC = {
	Default: `// Solid colour derived from name by default
<Avatar name="Alex Morgan" />`,

	Image: `// Pass src to show a photo - initials/bg are hidden
<Avatar name="Alex Morgan" src={storyAvatar("akhil")} size={40} />
<Avatar name="Sam Chen"   src={storyAvatar("maya")}  size={40} />`,

	Sizes: `<Avatar name="Sam Chen"     size={24} />
<Avatar name="David Swanson" size={28} />
<Avatar name="Jake Kim"      size={32} />
<Avatar name="Alex Park"     size={36} />
<Avatar name="Sam Patel"     size={40} />`,

	Presence: `<Avatar name="Sam Chen"     presence="online"  />
<Avatar name="David Swanson" presence="away"    />
<Avatar name="Jake Kim"      presence="offline" />
<Avatar name="Alex Park"     presence="dnd"     />`,

	Gradient: `// Pass gradient={true} to use auto-derived gradient
<Avatar name="Alex Morgan" gradient />

// Or pass custom stops
<Avatar name="Custom" gradient={["#7c3aed", "#1d4ed8"]} />`,

	CustomPalette: `// Override the built-in solid palette with your own (e.g. WCAG-tuned) set.
const BRAND = [
  "#4B3FD9", "#C53A12", "#4753B6", "#A65030",
  "#C81460", "#15663F", "#205AB5", "#1F1B17",
];

<Avatar name="Stripe"     palette={BRAND} />
<Avatar name="Figma"      palette={BRAND} />
<Avatar name="Linear"     palette={BRAND} />
<Avatar name="Anthropic"  palette={BRAND} />`,

	Seed: `// Derive the color from a stable id (seed) while initials still come from name.
// Same seed -> same color, even if the display name changes.
<Avatar name="Maya Chen"  seed="contact-42" />
<Avatar name="M. Chen"    seed="contact-42" />  {/* same color, different initials */}

// Different seeds -> independent colors
<Avatar name="Maya Chen"  seed="contact-99" />`,

	Stack: `<AvatarStack
  avatars={[
    { name: "Sam Chen" },
    { name: "David Swanson" },
    { name: "Jake Kim" },
    { name: "Alex Park" },
    { name: "Sam Patel" },
  ]}
  max={4}
  size={32}
/>`,

	Playground: `<Avatar name="Alex Morgan" size={32} />`,

	DarkMode: `<Avatar name="Sam Chen"     size={32} />
<Avatar name="David Swanson" size={32} presence="online" />
<Avatar name="Jake Kim"      size={32} src={storyAvatar("jake")} />
<AvatarStack avatars={[{ name: "A" }, { name: "B" }, { name: "C" }]} max={3} />`,
};

const meta: Meta<typeof Avatar> = {
	title: "Display/Avatar",
	component: Avatar,
	tags: ["autodocs"],
	parameters: {
		layout: "centered",
		docs: {
			description: {
				component:
					"User avatar with deterministic solid-color initials, optional photo (`src`), presence indicator, and five sizes. Pass `gradient` or `gradient={[from, to]}` to use gradient backgrounds.",
			},
		},
	},
	args: { name: "Alex Morgan" },
	argTypes: {
		name: { control: "text", description: "Full name - drives initials and background colour." },
		initials: {
			control: "text",
			description: "Override auto-derived initials (1–2 uppercase letters).",
		},
		seed: {
			control: "text",
			description:
				"Derive the background color from this string (e.g. a stable id) instead of `name`. Initials still come from `name`.",
		},
		palette: {
			control: false,
			description:
				"Override the built-in solid-color palette used for the name→color hash. Ignored when `gradient` is set.",
		},
		src: {
			control: "text",
			description: "Image URL. When provided, fills the circle and hides initials.",
		},
		alt: { control: "text", description: "Alt text for the image; falls back to `name`." },
		gradient: {
			control: false,
			description:
				"`true` uses the auto-derived gradient; `[from, to]` uses custom stops. Default is a solid colour.",
		},
		size: { control: "select", options: [24, 28, 32, 36, 40], description: "Diameter in px." },
		presence: {
			control: "select",
			options: ["online", "away", "offline", "dnd"],
			description: "Presence dot at bottom-right edge.",
		},
		children: { control: false },
		className: { control: false, description: "Class name added to the root element." },
		style: { control: false, description: "Inline styles for the root element." },
	},
};

export default meta;
type Story = StoryObj<typeof Avatar>;

export const Default: Story = {
	parameters: {
		docs: {
			description: {
				story:
					"Solid colour derived from the name hash. Same name always produces the same colour.",
			},
			source: { code: SRC.Default },
		},
	},
};

export const WithImage: Story = {
	name: "With image",
	parameters: {
		docs: {
			description: {
				story:
					"Pass `src` to show a photo. The circle clips to the image; initials and background are hidden.",
			},
			source: { code: SRC.Image },
		},
	},
	render: () => (
		<div style={{ display: "flex", gap: 12, alignItems: "center" }}>
			<Avatar name="Alex Morgan" src={storyAvatar("akhil")} size={40} />
			<Avatar name="Sam Chen" src={storyAvatar("maya")} size={40} />
			<Avatar name="David Swanson" src={storyAvatar("david")} size={40} presence="online" />
		</div>
	),
};

export const Sizes: Story = {
	parameters: {
		docs: {
			description: { story: "Five size tokens from 24 to 40 px." },
			source: { code: SRC.Sizes },
		},
	},
	render: () => (
		<div style={{ display: "flex", gap: 12, alignItems: "center" }}>
			<Avatar name="Sam Chen" size={24} />
			<Avatar name="David Swanson" size={28} />
			<Avatar name="Jake Kim" size={32} />
			<Avatar name="Alex Park" size={36} />
			<Avatar name="Sam Patel" size={40} />
		</div>
	),
};

export const Presence: Story = {
	parameters: {
		docs: {
			description: {
				story: "Presence dot positioned at the bottom-right edge, straddling the avatar border.",
			},
			source: { code: SRC.Presence },
		},
	},
	render: () => (
		<div style={{ display: "flex", gap: 16, alignItems: "center" }}>
			<div style={{ textAlign: "center" }}>
				<Avatar name="Sam Chen" presence="online" size={40} />
				<div style={{ fontSize: 11, marginTop: 6, color: "var(--ink-3)" }}>online</div>
			</div>
			<div style={{ textAlign: "center" }}>
				<Avatar name="David Swanson" presence="away" size={40} />
				<div style={{ fontSize: 11, marginTop: 6, color: "var(--ink-3)" }}>away</div>
			</div>
			<div style={{ textAlign: "center" }}>
				<Avatar name="Jake Kim" presence="offline" size={40} />
				<div style={{ fontSize: 11, marginTop: 6, color: "var(--ink-3)" }}>offline</div>
			</div>
			<div style={{ textAlign: "center" }}>
				<Avatar name="Alex Park" presence="dnd" size={40} />
				<div style={{ fontSize: 11, marginTop: 6, color: "var(--ink-3)" }}>dnd</div>
			</div>
		</div>
	),
};

export const GradientOption: Story = {
	name: "Gradient (opt-in)",
	parameters: {
		docs: {
			description: {
				story:
					"`gradient` is opt-in. Pass `gradient` (auto-derived) or `gradient={[from, to]}` (custom stops).",
			},
			source: { code: SRC.Gradient },
		},
	},
	render: () => (
		<div style={{ display: "flex", gap: 12, alignItems: "center" }}>
			<div style={{ textAlign: "center" }}>
				<Avatar name="Alex Morgan" size={40} />
				<div style={{ fontSize: 11, marginTop: 6, color: "var(--ink-3)" }}>solid (default)</div>
			</div>
			<div style={{ textAlign: "center" }}>
				<Avatar name="Alex Morgan" gradient size={40} />
				<div style={{ fontSize: 11, marginTop: 6, color: "var(--ink-3)" }}>gradient={"{true}"}</div>
			</div>
			<div style={{ textAlign: "center" }}>
				<Avatar name="Custom" gradient={["#7c3aed", "#1d4ed8"]} size={40} />
				<div style={{ fontSize: 11, marginTop: 6, color: "var(--ink-3)" }}>custom stops</div>
			</div>
		</div>
	),
};

// WCAG-tuned brand palette: each clears AA (4.5:1) with white text.
const BRAND_PALETTE = [
	"#4B3FD9",
	"#C53A12",
	"#4753B6",
	"#A65030",
	"#C81460",
	"#15663F",
	"#205AB5",
	"#1F1B17",
];

export const CustomPalette: Story = {
	name: "Custom palette",
	parameters: {
		docs: {
			description: {
				story:
					"Pass `palette` to override the built-in solid colors used by the name→color hash. Consumers (e.g. Cairn's CompanyLogo / PersonCard) can supply a WCAG-tuned set while keeping the deterministic mapping. Color selection still falls back to the built-in palette if `palette` is omitted.",
			},
			source: { code: SRC.CustomPalette },
		},
	},
	render: () => (
		<div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
			<div style={{ display: "flex", gap: 12, alignItems: "center" }}>
				<Avatar name="Default Palette" size={40} />
				<div style={{ fontSize: 11, color: "var(--ink-3)" }}>built-in palette (default)</div>
			</div>
			<div style={{ display: "flex", gap: 12, alignItems: "center" }}>
				{["Stripe", "Figma", "Linear", "Anthropic", "Airtable", "Loom"].map((n) => (
					<Avatar key={n} name={n} palette={BRAND_PALETTE} size={40} />
				))}
				<div style={{ fontSize: 11, color: "var(--ink-3)" }}>custom WCAG-tuned palette</div>
			</div>
		</div>
	),
};

export const Seed: Story = {
	name: "Seed (stable color from id)",
	parameters: {
		docs: {
			description: {
				story:
					"Pass `seed` to derive the background color from a stable string (e.g. a record id) instead of `name`. Initials still come from `name`/`initials`, so the color stays fixed even when the display name changes. Same seed → same color.",
			},
			source: { code: SRC.Seed },
		},
	},
	render: () => (
		<div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
			<div style={{ display: "flex", gap: 12, alignItems: "center" }}>
				<Avatar name="Maya Chen" seed="contact-42" size={40} />
				<Avatar name="M. Chen" seed="contact-42" size={40} />
				<div style={{ fontSize: 11, color: "var(--ink-3)" }}>
					same seed → same color, different initials
				</div>
			</div>
			<div style={{ display: "flex", gap: 12, alignItems: "center" }}>
				<Avatar name="Maya Chen" seed="contact-42" size={40} />
				<Avatar name="Maya Chen" seed="contact-99" size={40} />
				<div style={{ fontSize: 11, color: "var(--ink-3)" }}>
					same name, different seed → independent colors
				</div>
			</div>
		</div>
	),
};

export const Stack: Story = {
	parameters: {
		docs: {
			description: {
				story: "Overlapping stack with `+N` overflow badge when count exceeds `max`.",
			},
			source: { code: SRC.Stack },
		},
	},
	render: () => (
		<div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
			<AvatarStack
				avatars={[
					{ name: "Sam Chen" },
					{ name: "David Swanson" },
					{ name: "Jake Kim" },
					{ name: "Alex Park" },
					{ name: "Sam Patel" },
				]}
				max={4}
				size={32}
			/>
			<AvatarStack
				avatars={[{ name: "Sam Chen" }, { name: "David Swanson" }, { name: "Jake Kim" }]}
				max={4}
				size={24}
			/>
		</div>
	),
};

export const DarkMode: Story = {
	globals: { theme: "dark" },
	name: "Dark mode",
	parameters: {
		docs: {
			description: { story: "Solid colours and presence dots follow dark tokens automatically." },
			source: { code: SRC.DarkMode },
		},
	},
	decorators: [
		(Story) => (
			<div
				style={{
					background: "var(--cream-2)",
					padding: 24,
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
		<div style={{ display: "flex", gap: 16, alignItems: "center" }}>
			<Avatar name="Sam Chen" size={40} />
			<Avatar name="David Swanson" size={40} presence="online" />
			<Avatar name="Jake Kim" size={40} src={storyAvatar("jake")} presence="away" />
			<AvatarStack
				avatars={[{ name: "A" }, { name: "B" }, { name: "C" }, { name: "D" }, { name: "E" }]}
				max={3}
				size={32}
			/>
		</div>
	),
};

const PRESENCE_POSITIONS: AvatarPresencePosition[] = [
	"top-left",
	"top-right",
	"bottom-left",
	"bottom-right",
];

export const PresencePositions: Story = {
	name: "Presence - 4 corners (DS-79)",
	parameters: {
		docs: {
			description: {
				story:
					"The `presencePosition` prop (default `bottom-right`) places the dot at any of the four corners.",
			},
		},
	},
	render: () => (
		<div style={{ display: "flex", gap: 24, alignItems: "center" }}>
			{PRESENCE_POSITIONS.map((pos) => (
				<div key={pos} style={{ textAlign: "center" }}>
					<Avatar name="Sam Chen" size={40} presence="online" presencePosition={pos} />
					<div style={{ fontSize: 11, marginTop: 8, color: "var(--ink-3)" }}>{pos}</div>
				</div>
			))}
		</div>
	),
};

export const PresenceAllStatuses: Story = {
	name: "Presence - all statuses",
	parameters: {
		docs: {
			description: {
				story:
					"All four presence statuses rendered at `size=40` with the default `bottom-right` position.",
			},
		},
	},
	render: () => (
		<div style={{ display: "flex", gap: 24, alignItems: "center" }}>
			{(["online", "away", "offline", "dnd"] as const).map((status) => (
				<div key={status} style={{ textAlign: "center" }}>
					<Avatar name="Alex Park" size={40} presence={status} />
					<div style={{ fontSize: 11, marginTop: 8, color: "var(--ink-3)" }}>{status}</div>
				</div>
			))}
		</div>
	),
};

export const PresenceDark: Story = {
	globals: { theme: "dark" },
	name: "Presence - dark mode corners",
	parameters: {
		docs: {
			description: {
				story: "All four corner positions shown in dark mode.",
			},
		},
	},
	decorators: [
		(Story) => (
			<div
				style={{
					background: "var(--cream-2)",
					padding: 24,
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
		<div style={{ display: "flex", gap: 24, alignItems: "center" }}>
			{PRESENCE_POSITIONS.map((pos) => (
				<div key={pos} style={{ textAlign: "center" }}>
					<Avatar name="Sam Chen" size={40} presence="online" presencePosition={pos} />
					<div style={{ fontSize: 11, marginTop: 8, color: "var(--ink-3)" }}>{pos}</div>
				</div>
			))}
		</div>
	),
};
