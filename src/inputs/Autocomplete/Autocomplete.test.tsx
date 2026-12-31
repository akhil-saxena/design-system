import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import { Autocomplete } from ".";
type Item = { id: string; name: string };

const POOL: Item[] = [
	{ id: "1", name: "Stripe" },
	{ id: "2", name: "Automattic" },
	{ id: "3", name: "Supabase" },
];

function filter(items: Item[], q: string) {
	if (!q.trim()) return items;
	const lower = q.toLowerCase();
	return items.filter((c) => c.name.toLowerCase().includes(lower));
}

function Wrapper(props: {
	onSelect?: (i: Item) => void;
	onCreate?: (q: string) => void;
	recents?: Item[];
	initial?: string;
	pool?: Item[];
	onValueChange?: (q: string) => void;
}) {
	const [value, setValue] = useState(props.initial ?? "");
	const pool = props.pool ?? POOL;
	const items = filter(pool, value);
	return (
		<Autocomplete<Item>
			value={value}
			onValueChange={(q) => {
				setValue(q);
				props.onValueChange?.(q);
			}}
			items={items}
			recentItems={props.recents}
			onSelect={props.onSelect ?? (() => {})}
			onCreate={props.onCreate}
			getItemLabel={(i) => i.name}
			getItemKey={(i) => i.id}
			placeholder="Search…"
		/>
	);
}

describe("Autocomplete", () => {
	it("typing fires onValueChange", () => {
		const onValueChange = vi.fn();
		render(<Wrapper onValueChange={onValueChange} />);
		const input = screen.getByRole("combobox");
		fireEvent.change(input, { target: { value: "stri" } });
		expect(onValueChange).toHaveBeenCalledWith("stri");
	});

	it("trigger has role=combobox + aria-autocomplete=list", () => {
		render(<Wrapper />);
		const input = screen.getByRole("combobox");
		expect(input).toHaveAttribute("aria-autocomplete", "list");
	});

	it("empty focus + recentItems opens dropdown showing RECENT header", () => {
		const recents: Item[] = [
			{ id: "r1", name: "RecentA" },
			{ id: "r2", name: "RecentB" },
		];
		render(<Wrapper recents={recents} />);
		const input = screen.getByRole("combobox");
		fireEvent.focus(input);
		expect(screen.getByText("RECENT")).toBeInTheDocument();
		expect(screen.getByText("RecentA")).toBeInTheDocument();
		expect(screen.getByText("RecentB")).toBeInTheDocument();
	});

	it("ArrowDown+Enter calls onSelect with the active item", () => {
		const onSelect = vi.fn();
		render(<Wrapper onSelect={onSelect} initial="S" />);
		const input = screen.getByRole("combobox");
		fireEvent.focus(input);
		// Open via change to ensure dropdown open with items.
		fireEvent.change(input, { target: { value: "S" } });
		// activeIndex starts at 0 → Enter selects first item ("Stripe").
		fireEvent.keyDown(document, { key: "Enter" });
		expect(onSelect).toHaveBeenCalledTimes(1);
		expect(onSelect.mock.calls[0]![0].name).toBe("Stripe");
	});

	it("shows + Add button when items=[] + onCreate provided", () => {
		const onCreate = vi.fn();
		render(<Wrapper onCreate={onCreate} initial="Acme" pool={[]} />);
		const input = screen.getByRole("combobox");
		fireEvent.focus(input);
		fireEvent.change(input, { target: { value: "Acme" } });
		const addBtn = screen.getByRole("button", { name: /Add "Acme" as new/ });
		expect(addBtn).toBeInTheDocument();
		// Sanity: create button is NOT role=option.
		expect(addBtn.getAttribute("role")).not.toBe("option");
		fireEvent.click(addBtn);
		expect(onCreate).toHaveBeenCalledWith("Acme");
	});

	it("shows 'No results' when items=[] + no onCreate", () => {
		render(<Wrapper initial="zzzz" pool={[]} />);
		const input = screen.getByRole("combobox");
		fireEvent.focus(input);
		fireEvent.change(input, { target: { value: "zzzz" } });
		expect(screen.getByText("No results")).toBeInTheDocument();
	});
});

describe("Autocomplete ref", () => {
	it("exposes the underlying input, keeping generic inference intact", () => {
		// `ref` is a plain prop rather than forwardRef precisely so that T is still
		// inferred here — no explicit type argument on the element below.
		const ref = createRef<HTMLInputElement>();
		render(
			<Autocomplete
				value=""
				onValueChange={() => {}}
				items={[{ id: "1", name: "Alpha" }]}
				getItemLabel={(i) => i.name}
				getItemKey={(i) => i.id}
				onSelect={() => {}}
				ref={ref}
			/>,
		);
		expect(ref.current).toBeInstanceOf(HTMLInputElement);
		// The internal ref must still work: it drives focus return.
		ref.current?.focus();
		expect(document.activeElement).toBe(ref.current);
	});
});

describe("Autocomplete — closing and creating", () => {
	it("closes the list when focus leaves the field", () => {
		render(<Wrapper initial="s" />);
		const input = screen.getByRole("combobox");
		fireEvent.focus(input);
		expect(input).toHaveAttribute("aria-expanded", "true");
		fireEvent.blur(input);
		expect(input).toHaveAttribute("aria-expanded", "false");
		expect(document.querySelector('[role="listbox"]')).toBeNull();
	});

	it("stays open when focus moves to the 'add as new' button", () => {
		render(<Wrapper initial="zzz" onCreate={() => {}} />);
		const input = screen.getByRole("combobox");
		fireEvent.focus(input);
		const add = screen.getByRole("button", { name: /Add "zzz" as new/ });
		fireEvent.blur(input, { relatedTarget: add });
		expect(screen.getByRole("button", { name: /Add "zzz" as new/ })).toBeInTheDocument();
	});

	it("Enter creates a value that matches nothing, without submitting the form", () => {
		const onCreate = vi.fn();
		const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault());
		render(
			<form onSubmit={onSubmit}>
				<Wrapper initial="zzz" onCreate={onCreate} />
			</form>,
		);
		const input = screen.getByRole("combobox");
		fireEvent.focus(input);
		const notPrevented = fireEvent.keyDown(input, { key: "Enter" });
		expect(onCreate).toHaveBeenCalledWith("zzz");
		expect(notPrevented).toBe(false);
	});

	it("does not open an empty panel", () => {
		render(<Wrapper pool={[]} />);
		const input = screen.getByRole("combobox");
		fireEvent.focus(input);
		fireEvent.change(input, { target: { value: "a" } });
		fireEvent.change(input, { target: { value: "" } });
		expect(input).toHaveAttribute("aria-expanded", "false");
		expect(document.querySelector(".ds-atom-dropdown")).toBeNull();
		expect(input).not.toHaveAttribute("aria-controls");
	});

	it("names the field from its label, and stays closed when disabled", () => {
		render(
			<Autocomplete<Item>
				value="s"
				onValueChange={() => {}}
				items={POOL}
				onSelect={() => {}}
				getItemLabel={(i) => i.name}
				getItemKey={(i) => i.id}
				label="Company"
				disabled
			/>,
		);
		const input = screen.getByLabelText("Company");
		expect(input).toBeDisabled();
		expect(input).not.toHaveAttribute("aria-label");
		fireEvent.focus(input);
		expect(document.querySelector(".ds-atom-dropdown")).toBeNull();
	});
});
