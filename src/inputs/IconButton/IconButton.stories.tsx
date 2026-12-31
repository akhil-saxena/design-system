import type { Meta, StoryObj } from "@storybook/react-vite";
import { IconButton } from ".";
import { ChevronLeft, ChevronRight, Copy, Search, Trash2, X } from "../../icons";

const SRC = {
	Default: '<IconButton label="Close" icon={<X size={16} />} onClick={close} />',
	Variants: `<IconButton label="Close"   icon={<X size={16} />} />
<IconButton label="Search"  icon={<Search size={16} />} variant="secondary" />
<IconButton label="Copy"    icon={<Copy size={16} />} variant="primary" />
<IconButton label="Delete"  icon={<Trash2 size={16} />} variant="danger" />`,
	Sizes: `<IconButton label="Close" icon={<X size={12} />} size="sm" />
<IconButton label="Close" icon={<X size={16} />} size="md" />
<IconButton label="Close" icon={<X size={20} />} size="lg" />`,
};

const meta: Meta<typeof IconButton> = {
	title: "Inputs/IconButton",
	component: IconButton,
	tags: ["autodocs"],
	parameters: {
		layout: "centered",
		docs: {
			description: {
				component: [
					"Square, icon-only action button — close, dismiss, prev/next.",
					"",
					"`label` is a **required** prop rather than an optional `aria-label`. An icon-only",
					"control with no accessible name is the most common accessibility defect in a",
					"component library: the glyph carries the meaning visually and nothing carries it",
					"otherwise. Seventeen hand-rolled icon buttons across ten components each had to",
					"remember it individually. Making it required means an unnamed icon button cannot",
					"be constructed at all.",
					"",
					"For an action with visible text use `Button`, which also accepts a leading `icon`.",
					"",
					"All styling lives in `primitives.css`, so a composing component can restyle it",
					"through the cascade with its own `className` — which is how Lightbox, Pagination,",
					"Calendar and DatePicker keep their bespoke treatment while sharing the primitive.",
				].join("\n"),
			},
		},
	},
	argTypes: {
		label: {
			control: "text",
			description: "Accessible name. Required — the icon alone cannot name the control.",
			table: { type: { summary: "string" } },
		},
		icon: {
			control: false,
			description: "The glyph. Pass a sized icon, for example `<X size={16} />`.",
			table: { type: { summary: "ReactNode" } },
		},
		variant: {
			control: { type: "select" },
			options: ["ghost", "secondary", "primary", "danger"],
			table: { defaultValue: { summary: "ghost" } },
		},
		size: {
			control: { type: "select" },
			options: ["sm", "md", "lg"],
			description: "`sm` 24px, `md` 32px, `lg` 40px. Size the icon to match: 12, 16 and 20.",
			table: { defaultValue: { summary: "md" } },
		},
		loading: { control: "boolean" },
		disabled: { control: "boolean", description: "Blocks interaction and dims the button." },
		className: { control: false, description: "Extra class names for the button element." },
	},
	args: { label: "Close", icon: <X size={16} /> },
};
export default meta;
type Story = StoryObj<typeof IconButton>;

const Row = ({ children }: { children: React.ReactNode }) => (
	<div style={{ display: "flex", gap: 12, alignItems: "center" }}>{children}</div>
);

const describe = (story: string) => ({ description: { story } });

export const Default: Story = {
	parameters: {
		docs: {
			source: { code: SRC.Default },
			...describe("Use the controls to try each variant, size and state."),
		},
	},
};

export const Variants: Story = {
	parameters: {
		docs: {
			source: { code: SRC.Variants },
			...describe(
				"`ghost` is the default, for toolbars and close buttons. `secondary` is outlined, `primary` is filled in the brand accent, and `danger` is for destructive actions.",
			),
		},
	},
	render: () => (
		<Row>
			<IconButton label="Close" icon={<X size={16} />} />
			<IconButton label="Search" icon={<Search size={16} />} variant="secondary" />
			<IconButton label="Copy" icon={<Copy size={16} />} variant="primary" />
			<IconButton label="Delete" icon={<Trash2 size={16} />} variant="danger" />
		</Row>
	),
};

export const Sizes: Story = {
	parameters: {
		docs: {
			source: { code: SRC.Sizes },
			...describe(
				"Three square sizes: 24, 32 and 40 pixels. `sm` is the smallest that is still an adequate target.",
			),
		},
	},
	render: () => (
		<Row>
			<IconButton label="Close small" icon={<X size={12} />} size="sm" />
			<IconButton label="Close medium" icon={<X size={16} />} size="md" />
			<IconButton label="Close large" icon={<X size={20} />} size="lg" />
		</Row>
	),
};

export const States: Story = {
	parameters: {
		docs: describe(
			"Resting, disabled and loading. While loading, the spinner replaces the glyph and the button keeps its size and its accessible name.",
		),
	},
	render: () => (
		<Row>
			<IconButton label="Next" icon={<ChevronRight size={16} />} />
			<IconButton label="Previous, unavailable" icon={<ChevronLeft size={16} />} disabled />
			{/* The label stays the accessible name while loading, so a name-based
			    query keeps matching across the transition. */}
			<IconButton label="Saving" icon={<Copy size={16} />} loading />
		</Row>
	),
};

export const DarkMode: Story = {
	globals: { theme: "dark" },
	parameters: { docs: describe("The four variants on a dark surface.") },
	render: () => (
		<div style={{ background: "var(--cream-2)", padding: 24, borderRadius: 8 }}>
			<Row>
				<IconButton label="Close" icon={<X size={16} />} />
				<IconButton label="Search" icon={<Search size={16} />} variant="secondary" />
				<IconButton label="Copy" icon={<Copy size={16} />} variant="primary" />
				<IconButton label="Delete" icon={<Trash2 size={16} />} variant="danger" />
			</Row>
		</div>
	),
};
