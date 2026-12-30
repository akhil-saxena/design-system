import { fireEvent, render, screen } from "@testing-library/react";
import { useRef, useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { ContextMenu, Popover } from "../overlays/Popover";

function Example({ withPanelButtons = true }: { withPanelButtons?: boolean }) {
	const anchorRef = useRef<HTMLButtonElement>(null);
	const [open, setOpen] = useState(true);
	return (
		<>
			<button type="button" ref={anchorRef} onClick={() => setOpen((o) => !o)}>
				Trigger
			</button>
			<button type="button">After</button>
			<Popover anchorRef={anchorRef} open={open} onOpenChange={setOpen} ariaLabel="Details">
				{withPanelButtons ? (
					<>
						<button type="button">First</button>
						<button type="button">Last</button>
					</>
				) : (
					<p>Nothing to focus</p>
				)}
			</Popover>
		</>
	);
}

const button = (name: string) => screen.getByRole("button", { name });

describe("a portaled panel in the Tab order", () => {
	it("moves Tab from the anchor into the panel", () => {
		render(<Example />);
		button("Trigger").focus();
		const moved = fireEvent.keyDown(button("Trigger"), { key: "Tab" });
		expect(moved).toBe(false);
		expect(document.activeElement).toBe(button("First"));
	});

	it("moves Shift+Tab from the panel's first control back to the anchor", () => {
		render(<Example />);
		button("First").focus();
		fireEvent.keyDown(button("First"), { key: "Tab", shiftKey: true });
		expect(document.activeElement).toBe(button("Trigger"));
	});

	it("hands Tab on the last control back to the anchor without cancelling it", () => {
		render(<Example />);
		button("Last").focus();
		const leftToBrowser = fireEvent.keyDown(button("Last"), { key: "Tab" });
		expect(leftToBrowser).toBe(true);
		expect(document.activeElement).toBe(button("Trigger"));
	});

	it("leaves Tab alone when the panel has nothing to focus", () => {
		render(<Example withPanelButtons={false} />);
		button("Trigger").focus();
		expect(fireEvent.keyDown(button("Trigger"), { key: "Tab" })).toBe(true);
	});

	it("returns focus to the anchor when the panel closes with focus inside", () => {
		render(<Example />);
		button("First").focus();
		fireEvent.focusIn(button("First"));
		fireEvent.keyDown(document, { key: "Escape" });
		expect(screen.queryByRole("dialog")).toBeNull();
		expect(document.activeElement).toBe(button("Trigger"));
	});
});

describe("ContextMenu keyboard", () => {
	function Menu({ onSelect }: { onSelect: () => void }) {
		const anchorRef = useRef<HTMLButtonElement>(null);
		return (
			<>
				<button type="button" ref={anchorRef}>
					More
				</button>
				<ContextMenu
					anchorRef={anchorRef}
					open={true}
					onOpenChange={() => {}}
					ariaLabel="Actions"
					items={[
						{ label: "Rename", onSelect },
						{ label: "Archive", onSelect, disabled: true },
						{ label: "Delete", onSelect, variant: "danger" },
					]}
				/>
			</>
		);
	}
	const item = (name: string) => screen.getByRole("menuitem", { name });

	it("moves between enabled items with the arrow keys, wrapping at the ends", () => {
		render(<Menu onSelect={vi.fn()} />);
		item("Rename").focus();
		fireEvent.keyDown(item("Rename"), { key: "ArrowDown" });
		expect(document.activeElement).toBe(item("Delete"));
		fireEvent.keyDown(item("Delete"), { key: "ArrowDown" });
		expect(document.activeElement).toBe(item("Rename"));
		fireEvent.keyDown(item("Rename"), { key: "End" });
		expect(document.activeElement).toBe(item("Delete"));
	});
});
