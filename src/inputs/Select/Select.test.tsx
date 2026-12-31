import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { Select, type SelectOption } from ".";
import { Modal } from "../../overlays/Modal";
const STATUS_OPTIONS: SelectOption[] = [
	{ value: "wishlist", label: "Wishlist", dotColor: "#9ca3af" },
	{ value: "applied", label: "Applied", dotColor: "var(--amber)" },
	{ value: "interview", label: "Interview", dotColor: "#3b82f6" },
	{ value: "offer", label: "Offer", dotColor: "#10b981" },
	{ value: "rejected", label: "Rejected", dotColor: "#ef4444" },
];

function Harness({
	onChange,
	initialValue = null,
	searchable = true,
}: {
	onChange?: (v: string) => void;
	initialValue?: string | null;
	searchable?: boolean;
}) {
	const [value, setValue] = useState<string | null>(initialValue);
	return (
		<Select
			value={value}
			onChange={(v) => {
				setValue(v);
				onChange?.(v);
			}}
			options={STATUS_OPTIONS}
			placeholder="Choose status"
			searchable={searchable}
		/>
	);
}

describe("Select", () => {
	it("renders placeholder when value is null", () => {
		render(<Harness />);
		const trigger = screen.getByRole("combobox");
		expect(trigger.textContent).toContain("Choose status");
	});

	it("trigger has correct ARIA: combobox + haspopup=listbox + aria-controls", () => {
		render(<Harness />);
		const trigger = screen.getByRole("combobox");
		expect(trigger.getAttribute("aria-haspopup")).toBe("listbox");
		expect(trigger.getAttribute("aria-expanded")).toBe("false");
		// Closed, there is no listbox in the document for aria-controls to point at.
		expect(trigger.getAttribute("aria-controls")).toBeNull();
		fireEvent.click(trigger);
		const listId = trigger.getAttribute("aria-controls");
		expect(listId).toBeTruthy();
		expect(document.getElementById(listId as string)?.getAttribute("role")).toBe("listbox");
	});

	it("clicking trigger opens the listbox with all options visible in document.body", () => {
		render(<Harness searchable={false} />);
		const trigger = screen.getByRole("combobox");
		fireEvent.click(trigger);
		expect(trigger.getAttribute("aria-expanded")).toBe("true");
		const opts = document.body.querySelectorAll('[role="option"]');
		expect(opts.length).toBe(STATUS_OPTIONS.length);
	});

	it("ArrowDown then Enter selects the next option (calls onChange with value)", () => {
		const onChange = vi.fn();
		render(<Harness onChange={onChange} searchable={false} />);
		const trigger = screen.getByRole("combobox");
		fireEvent.click(trigger);
		// activeIndex starts at 0; ArrowDown moves to 1, Enter selects index 1.
		fireEvent.keyDown(document, { key: "ArrowDown" });
		fireEvent.keyDown(document, { key: "Enter" });
		expect(onChange).toHaveBeenCalledWith(STATUS_OPTIONS[1]!.value);
	});

	it("search filters options by case-insensitive label substring", () => {
		render(<Harness />);
		fireEvent.click(screen.getByRole("combobox"));
		const search = document.body.querySelector(
			".ds-atom-select-search input",
		) as HTMLInputElement | null;
		expect(search).not.toBeNull();
		fireEvent.change(search!, { target: { value: "off" } });
		const visible = Array.from(document.body.querySelectorAll('[role="option"]'));
		expect(visible.length).toBe(1);
		expect(visible[0]!.textContent).toContain("Offer");
	});

	it("empty filter result shows the No results empty state", () => {
		render(<Harness />);
		fireEvent.click(screen.getByRole("combobox"));
		const search = document.body.querySelector(
			".ds-atom-select-search input",
		) as HTMLInputElement | null;
		fireEvent.change(search!, { target: { value: "zzznomatch" } });
		expect(document.body.querySelectorAll('[role="option"]').length).toBe(0);
		expect(document.body.textContent).toContain("No results");
	});

	it("Escape closes the dropdown (aria-expanded back to false)", () => {
		render(<Harness searchable={false} />);
		const trigger = screen.getByRole("combobox");
		fireEvent.click(trigger);
		expect(trigger.getAttribute("aria-expanded")).toBe("true");
		fireEvent.keyDown(document, { key: "Escape" });
		expect(trigger.getAttribute("aria-expanded")).toBe("false");
	});
});

describe("Select — closing", () => {
	// userEvent-style press: a real click is a mousedown followed by a click, and the
	// outside-click handler listens on mousedown.
	const press = (el: Element) => {
		fireEvent.mouseDown(el);
		fireEvent.click(el);
	};

	it("closes when its own trigger is pressed while open", () => {
		render(<Harness />);
		const trigger = screen.getByRole("combobox");
		press(trigger);
		expect(trigger).toHaveAttribute("aria-expanded", "true");
		press(trigger);
		expect(trigger).toHaveAttribute("aria-expanded", "false");
	});

	it("Escape closes the dropdown without closing the Modal around it", () => {
		const onClose = vi.fn();
		render(
			<Modal open={true} onClose={onClose} title="Edit">
				<Harness />
			</Modal>,
		);
		const trigger = screen.getByRole("combobox");
		press(trigger);
		fireEvent.keyDown(document, { key: "Escape" });

		expect(trigger).toHaveAttribute("aria-expanded", "false");
		expect(onClose).not.toHaveBeenCalled();

		fireEvent.keyDown(document, { key: "Escape" });
		expect(onClose).toHaveBeenCalledTimes(1);
	});

	it("opens on the selected option and brings it into view", () => {
		const scrollIntoView = vi.fn();
		const original = HTMLElement.prototype.scrollIntoView;
		HTMLElement.prototype.scrollIntoView = scrollIntoView;
		try {
			render(<Harness initialValue="interview" searchable={false} />);
			const trigger = screen.getByRole("combobox");
			fireEvent.click(trigger);
			const active = document.getElementById(
				trigger.getAttribute("aria-activedescendant") as string,
			);
			expect(active?.textContent).toContain("Interview");
			expect(scrollIntoView).toHaveBeenCalled();

			// A keyboard move reveals the new option; a hover does not scroll the list.
			scrollIntoView.mockClear();
			fireEvent.keyDown(document, { key: "ArrowDown" });
			expect(scrollIntoView).toHaveBeenCalledTimes(1);
			scrollIntoView.mockClear();
			fireEvent.mouseEnter(document.querySelectorAll('[role="option"]')[0] as Element);
			expect(scrollIntoView).not.toHaveBeenCalled();
		} finally {
			HTMLElement.prototype.scrollIntoView = original;
		}
	});

	it("marks the trigger invalid when there is an error message", () => {
		render(
			<Select value={null} onChange={() => {}} options={STATUS_OPTIONS} errorMessage="Required" />,
		);
		const trigger = screen.getByRole("combobox");
		expect(trigger).toHaveAttribute("aria-invalid", "true");
		expect(trigger.dataset.error).toBe("true");
	});
});
