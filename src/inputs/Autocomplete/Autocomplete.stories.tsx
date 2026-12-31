import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Autocomplete, type AutocompleteProps } from ".";

interface Company {
	id: string;
	name: string;
	city: string;
}

const COMPANIES: Company[] = [
	{ id: "atlas", name: "Atlas Freight", city: "Rotterdam" },
	{ id: "birch", name: "Birch & Co", city: "Oslo" },
	{ id: "cobalt", name: "Cobalt Labs", city: "Berlin" },
	{ id: "delta", name: "Delta Works", city: "Lisbon" },
	{ id: "ember", name: "Ember Studio", city: "Dublin" },
	{ id: "fjord", name: "Fjord Systems", city: "Bergen" },
	{ id: "grove", name: "Grove Analytics", city: "Vienna" },
	{ id: "harbor", name: "Harbor Logistics", city: "Hamburg" },
	{ id: "iris", name: "Iris Optics", city: "Zurich" },
	{ id: "juniper", name: "Juniper Health", city: "Madrid" },
];

// Every Autocomplete prop is listed so the props table documents the real component;
// the list and the state (value, items, the callbacks) are supplied by CompanyField.
type StoryArgs = Partial<AutocompleteProps<Company>> & {
	/** Story only: turns the "add as new" row on by passing `onCreate`. */
	allowCreate?: boolean;
	/** Story only: the text the field starts with. */
	initialQuery?: string;
};

/** Filters the list as the consumer would: Autocomplete never filters by itself. */
function CompanyField({
	allowCreate,
	initialQuery = "",
	onCreate,
	value: _value,
	onValueChange: _onValueChange,
	items: _items,
	onSelect: _onSelect,
	getItemLabel: _getItemLabel,
	getItemKey: _getItemKey,
	...props
}: StoryArgs) {
	const [query, setQuery] = useState(initialQuery);
	const [created, setCreated] = useState<string | null>(null);
	const q = query.trim().toLowerCase();
	const items = q ? COMPANIES.filter((c) => c.name.toLowerCase().includes(q)) : COMPANIES;
	return (
		<div style={{ width: 280 }}>
			<Autocomplete<Company>
				{...props}
				value={query}
				onValueChange={setQuery}
				items={items}
				onSelect={(company) => setQuery(company.name)}
				getItemLabel={(company) => company.name}
				getItemKey={(company) => company.id}
				onCreate={
					allowCreate
						? (name) => {
								setCreated(name);
								onCreate?.(name);
							}
						: undefined
				}
			/>
			{created ? (
				<p style={{ font: "12px var(--font)", color: "var(--ink-3)", margin: "8px 0 0" }}>
					Created “{created}”.
				</p>
			) : null}
		</div>
	);
}

const story = (text: string) => ({ docs: { description: { story: text } } });

const meta: Meta<StoryArgs> = {
	title: "Inputs/Autocomplete",
	// The cast keeps the documented props those of Autocomplete itself: the stories
	// render it through CompanyField, which only supplies the list and the state.
	component: Autocomplete as unknown as Meta<StoryArgs>["component"],
	tags: ["autodocs"],
	parameters: {
		layout: "centered",
		docs: {
			description: {
				component:
					"A text field that suggests matches as you type. You filter the list and pass the result as `items`, so it works the same for a local array and for a server search (`loading` covers the wait). It can show `recentItems` before anything is typed, and offer to create a value that matches nothing with `onCreate`. Arrow keys move through the list, Enter picks, Escape closes, and leaving the field closes it too.",
			},
		},
	},
	args: {
		placeholder: "Search companies",
		disabled: false,
		loading: false,
		error: false,
		allowCreate: false,
	},
	argTypes: {
		value: { control: false, description: "The text in the field." },
		onValueChange: { control: false, description: "Called with the new text on every keystroke." },
		items: {
			control: false,
			description: "The matches to show. Filter them yourself: the component does not.",
		},
		recentItems: {
			control: false,
			description: "Shown under a “Recent” heading while the field is focused and empty.",
		},
		onSelect: { control: false, description: "Called with the item the user picked." },
		onCreate: {
			control: false,
			description:
				"When given, a query with no match offers “Add … as new”; called with the query. Enter triggers it.",
		},
		getItemLabel: { control: false, description: "Returns the text for an item." },
		getItemKey: { control: false, description: "Returns a unique key for an item." },
		renderItem: {
			control: false,
			description: "Renders an option row yourself; receives the item and whether it is active.",
		},
		placeholder: { control: "text", description: "Shown while the field is empty." },
		label: { control: "text", description: "Label above the field, wired to it." },
		ariaLabel: {
			control: "text",
			description: "Accessible name, when there is no visible `label`.",
		},
		hint: { control: "text", description: "Help text under the field, announced with it." },
		error: { control: "boolean", description: "Marks the field invalid and outlines it in red." },
		errorMessage: {
			control: "text",
			description: "Error text under the field. Setting it also marks the field invalid.",
		},
		disabled: { control: "boolean", description: "Disables the field and keeps the list closed." },
		loading: {
			control: "boolean",
			description: "Shows a loading row in place of the matches while they are fetched.",
		},
		loadingText: { control: "text", description: "The text of the loading row." },
		ref: { control: false, description: "Ref to the underlying `<input>`." },
		className: { control: false, description: "Class name added to the `<input>`." },
		style: { control: false, description: "Inline styles for the `<input>`." },
		allowCreate: {
			control: "boolean",
			// No `table.category` here: this Storybook theme cannot render a category row
			// in the props table, and the whole docs page fails with it.
			description: "Story only: passes `onCreate`, so a query with no match can be added.",
		},
		initialQuery: { control: false, table: { disable: true } },
	},
	render: (args) => <CompanyField {...args} />,
};

export default meta;
type Story = StoryObj<StoryArgs>;

export const Default: Story = {
	parameters: story("Type to filter. Use the controls to try each prop."),
};

export const WithLabelAndHint: Story = {
	args: { label: "Company", hint: "Start typing a name." },
	parameters: story("`label` and `hint`, wired to the field."),
};

export const WithRecents: Story = {
	args: { recentItems: [COMPANIES[0], COMPANIES[2], COMPANIES[3]] as Company[] },
	parameters: story("`recentItems` show as soon as the empty field is focused."),
};

export const WithOnCreate: Story = {
	args: { allowCreate: true, initialQuery: "Kestrel Aviation" },
	parameters: story(
		"With `onCreate`, a query that matches nothing offers to add it. Focus the field and press Enter.",
	),
};

export const NoResults: Story = {
	args: { initialQuery: "zzz" },
	parameters: story("Without `onCreate`, a query that matches nothing shows an empty row."),
};

export const Loading: Story = {
	args: { loading: true, initialQuery: "co" },
	parameters: story("`loading` shows a loading row while a server search is in flight."),
};

export const CustomRenderItem: Story = {
	args: {
		renderItem: (company: Company) => (
			<span style={{ display: "flex", justifyContent: "space-between", gap: 12, flex: 1 }}>
				<span>{company.name}</span>
				<span style={{ color: "var(--ink-3)", fontSize: 12 }}>{company.city}</span>
			</span>
		),
	},
	parameters: story("`renderItem` draws the row: here a name with its city."),
};

export const WithError: Story = {
	args: { label: "Company", errorMessage: "Choose a company from the list." },
	parameters: story("`errorMessage` outlines the field in red and explains what is needed."),
};

export const Disabled: Story = {
	args: { disabled: true, initialQuery: "Cobalt Labs" },
	parameters: story("Disabled: dimmed, and the list stays closed."),
};

export const DarkMode: Story = {
	globals: { theme: "dark" },
	args: { label: "Company" },
	parameters: story("On a dark surface."),
	decorators: [
		(Story) => (
			<div style={{ background: "var(--cream-2)", padding: 16, borderRadius: 8 }}>
				<Story />
			</div>
		),
	],
};
