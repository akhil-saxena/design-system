import { render } from "@testing-library/react";
import { createRef } from "react";
import { describe, expect, it } from "vitest";
import { Divider } from ".";

describe("Divider", () => {
	it("renders a horizontal rule by default", () => {
		const { container } = render(<Divider />);
		const el = container.querySelector(".ds-atom-divider") as HTMLDivElement;
		expect(el).not.toBeNull();
		expect(el.dataset.orient).toBe("horizontal");
	});

	it("renders vertically when vertical prop set", () => {
		const { container } = render(<Divider vertical />);
		const el = container.querySelector(".ds-atom-divider") as HTMLDivElement;
		expect(el.dataset.orient).toBe("vertical");
	});

	it("renders label between two hairlines", () => {
		const { container, getByText } = render(<Divider label="OR" />);
		expect(getByText("OR")).toBeInTheDocument();
		const el = container.querySelector(".ds-atom-divider") as HTMLDivElement;
		expect(el.dataset.labeled).toBe("true");
		// labeled layout has two line spans + one label span
		expect(el.querySelectorAll("span").length).toBe(3);
	});

	it("emits data-spacing", () => {
		const { container } = render(<Divider spacing="md" />);
		const el = container.querySelector(".ds-atom-divider") as HTMLDivElement;
		expect(el.dataset.spacing).toBe("md");
	});

	it("emits data-style for dashed accent", () => {
		const { container } = render(<Divider accent="dashed" />);
		const el = container.querySelector(".ds-atom-divider") as HTMLDivElement;
		expect(el.dataset.style).toBe("dashed");
		// accent suppresses inline bg so the CSS rule can paint the dashed border
		expect(el.style.background).toBe("");
	});

	it("passes the color prop to the sheet as a custom property", () => {
		const { container } = render(<Divider color="#ff0000" />);
		const el = container.querySelector(".ds-atom-divider") as HTMLDivElement;
		expect(el.style.getPropertyValue("--ds-divider-color")).toBe("#ff0000");
		// Thickness and fill are the sheet's job; inline ones used to override the accents.
		expect(el.style.height).toBe("");
		expect(el.style.background).toBe("");
	});

	it("is a separator, vertical when asked", () => {
		const { getByRole, rerender } = render(<Divider />);
		expect(getByRole("separator")).not.toHaveAttribute("aria-orientation");
		rerender(<Divider vertical />);
		expect(getByRole("separator")).toHaveAttribute("aria-orientation", "vertical");
	});

	it("applies an accent to a labelled divider", () => {
		const { container } = render(<Divider label="OR" accent="dashed" />);
		const el = container.querySelector(".ds-atom-divider") as HTMLDivElement;
		expect(el.dataset.style).toBe("dashed");
		expect(el.querySelectorAll(".ds-atom-divider-line")).toHaveLength(2);
	});

	it("ignores a label when vertical, where there is no room for one", () => {
		const { container, queryByText } = render(<Divider vertical label="OR" />);
		expect(queryByText("OR")).toBeNull();
		expect(container.querySelector(".ds-atom-divider")?.hasAttribute("data-labeled")).toBe(false);
	});

	it("forwards ref", () => {
		const ref = createRef<HTMLDivElement>();
		render(<Divider ref={ref} />);
		expect(ref.current).toBeInstanceOf(HTMLDivElement);
	});

	it("draws the brand accent, and still accepts its old name", () => {
		const { container, rerender } = render(<Divider accent="brand" />);
		const style = () => (container.querySelector(".ds-atom-divider") as HTMLElement).dataset.style;
		expect(style()).toBe("brand");
		rerender(<Divider accent="amber" />);
		expect(style()).toBe("brand");
	});
});
