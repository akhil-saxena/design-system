import { act, fireEvent, render, renderHook, screen } from "@testing-library/react";
import { StrictMode, useRef } from "react";
import { describe, expect, it, vi } from "vitest";
import { Breadcrumbs } from "./data-display/Breadcrumbs";
import { Carousel } from "./data-display/Carousel";
import { SegmentedControl } from "./data-display/SegmentedControl";
import { RollingNumber } from "./display/RollingNumber";
import { useLongPress } from "./hooks/useLongPress";
import { useSortableTable } from "./hooks/useSortableTable";
import { Select } from "./inputs/Select";
import { StarRating } from "./inputs/StarRating";
import { Toggle } from "./inputs/Toggle";
import { ActionSheet } from "./overlays/ActionSheet";
import { Lightbox } from "./overlays/Lightbox";
import { Sheet } from "./overlays/Sheet";
import { Coachmark } from "./patterns/Coachmark";

/**
 * One regression test for each of the smaller findings from the review pass.
 * The larger ones have tests beside their components.
 */
describe("overlays", () => {
	it("Lightbox reopens on the requested slide, not the last one viewed", () => {
		const items = [
			{ src: "/a.jpg", alt: "A" },
			{ src: "/b.jpg", alt: "B" },
			{ src: "/c.jpg", alt: "C" },
		];
		const lightbox = (open: boolean) => (
			<Lightbox open={open} onClose={() => {}} items={items} activeIndex={0} />
		);
		const { rerender, baseElement } = render(lightbox(true));
		fireEvent.keyDown(document, { key: "ArrowRight" });
		expect(baseElement.querySelector("img")?.getAttribute("src")).toBe("/b.jpg");

		rerender(lightbox(false));
		rerender(lightbox(true));
		expect(baseElement.querySelector("img")?.getAttribute("src")).toBe("/a.jpg");
	});

	it("ActionSheet ignores a second tap while it is closing", () => {
		const onSelect = vi.fn();
		const items = [{ label: "Delete", onSelect }];
		const { rerender } = render(<ActionSheet open onClose={() => {}} items={items} />);
		const item = screen.getByRole("menuitem", { name: "Delete" });
		fireEvent.click(item);
		rerender(<ActionSheet open={false} onClose={() => {}} items={items} />);
		fireEvent.click(item);
		expect(onSelect).toHaveBeenCalledTimes(1);
	});

	it("Sheet is named by its title alone, not title plus Close", () => {
		render(
			<Sheet open={true} onClose={() => {}} title="Settings">
				<p>body</p>
			</Sheet>,
		);
		expect(screen.getByRole("dialog", { name: "Settings" })).toBeInTheDocument();
	});
});

describe("inputs", () => {
	it("an uncontrolled Toggle does not pin a stale aria-checked", () => {
		render(<Toggle label="Notifications" />);
		const toggle = screen.getByRole("switch");
		expect(toggle).not.toHaveAttribute("aria-checked");
		fireEvent.click(toggle);
		expect(toggle).toBeChecked();
	});

	it("StarRating moves focus with the arrow keys", () => {
		render(<StarRating value={2} onChange={() => {}} label="Rating" />);
		const two = screen.getByLabelText("2 stars");
		two.focus();
		fireEvent.keyDown(two, { key: "ArrowRight" });
		expect(document.activeElement).toBe(screen.getByLabelText("3 stars"));
	});

	it("StarRating keeps a tab stop for a fractional value", () => {
		const { container } = render(<StarRating value={3.5} onChange={() => {}} label="Rating" />);
		expect(container.querySelectorAll('[tabindex="0"]')).toHaveLength(1);
	});

	it("Select is named by its visible label, not its placeholder", () => {
		render(
			<Select
				label="Country"
				placeholder="Select…"
				value={null}
				onChange={() => {}}
				options={[{ value: "in", label: "India" }]}
			/>,
		);
		expect(screen.getByRole("combobox", { name: "Country" })).toBeInTheDocument();
	});
});

describe("data display", () => {
	it("SegmentedControl stays reachable when the selected option is disabled", () => {
		render(
			<SegmentedControl
				ariaLabel="View"
				value="week"
				onChange={() => {}}
				options={[
					{ value: "day", label: "Day" },
					{ value: "week", label: "Week", disabled: true },
				]}
			/>,
		);
		expect(screen.getByRole("radio", { name: "Day" })).toHaveAttribute("tabindex", "0");
	});

	it("Carousel clamps to the last slide when slides are removed", () => {
		const slide = (n: number) => ({ id: String(n), content: <p>Slide {n}</p> });
		const { rerender } = render(
			<Carousel slides={[slide(1), slide(2), slide(3)]} defaultIndex={2} ariaLabel="Demo" />,
		);
		rerender(<Carousel slides={[slide(1)]} defaultIndex={2} ariaLabel="Demo" />);
		const [only] = screen.getAllByRole("group", { hidden: true });
		expect(only).toHaveAttribute("aria-hidden", "false");
	});

	it("Carousel takes off-screen slides out of the tab order", () => {
		const slide = (n: number) => ({
			id: String(n),
			content: <button type="button">Go {n}</button>,
		});
		render(<Carousel slides={[slide(1), slide(2)]} ariaLabel="Demo" />);
		const hidden = screen.getAllByRole("group", { hidden: true })[1] as HTMLElement;
		expect(hidden.hasAttribute("inert")).toBe(true);
	});

	it("Breadcrumbs overflow items receive a real event from the keyboard", () => {
		const seen: string[] = [];
		const items = ["Home", "Projects", "Alpha", "Docs", "Guide", "Page"].map((label) => ({
			label,
			onClick: (e: { preventDefault: () => void }) => {
				e.preventDefault();
				seen.push(label);
			},
		}));
		render(<Breadcrumbs items={items} maxVisible={3} />);
		fireEvent.click(screen.getByRole("button", { name: /hidden breadcrumb/i }));
		expect(() => fireEvent.keyDown(document, { key: "Enter" })).not.toThrow();
		expect(seen).toHaveLength(1);
	});

	it("RollingNumber exposes its value as text", () => {
		render(<RollingNumber value={42} />);
		expect(screen.getByRole("status")).toHaveTextContent("42");
	});
});

describe("patterns and hooks", () => {
	it("Coachmark closes and is remembered when the tour is finished", () => {
		localStorage.removeItem("tour");
		const onDone = vi.fn();
		function Example() {
			const anchorRef = useRef<HTMLButtonElement>(null);
			return (
				<>
					<button type="button" ref={anchorRef}>
						Anchor
					</button>
					<Coachmark
						anchorRef={anchorRef}
						title="Last step"
						step={2}
						total={2}
						onDone={onDone}
						storageKey="tour"
					/>
				</>
			);
		}
		render(<Example />);
		fireEvent.click(screen.getByRole("button", { name: "Done" }));
		expect(onDone).toHaveBeenCalledTimes(1);
		expect(screen.queryByText("Last step")).toBeNull();
		expect(localStorage.getItem("tour")).toBe("dismissed");
	});

	it("useSortableTable flips direction once per toggle under StrictMode", () => {
		const rows = [{ name: "b" }, { name: "a" }];
		const { result } = renderHook(() => useSortableTable(rows, { defaultCol: "name" }), {
			wrapper: StrictMode,
		});
		expect(result.current.sortDir).toBe("asc");
		act(() => result.current.toggleSort("name"));
		expect(result.current.sortDir).toBe("desc");
		act(() => result.current.toggleSort("name"));
		expect(result.current.sortDir).toBe("asc");
	});

	it("useLongPress does not fire after the element has unmounted", () => {
		vi.useFakeTimers();
		const onLongPress = vi.fn();
		const { result, unmount } = renderHook(() => useLongPress(onLongPress, 600));
		result.current.onPointerDown({} as never);
		unmount();
		vi.advanceTimersByTime(1000);
		expect(onLongPress).not.toHaveBeenCalled();
		vi.useRealTimers();
	});
});
