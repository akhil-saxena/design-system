import { fireEvent, render } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { Radio, RadioGroup } from ".";
describe("Radio (standalone)", () => {
	it("renders type=radio", () => {
		const { getByRole } = render(<Radio name="x" value="a" label="A" />);
		expect(getByRole("radio")).toHaveAttribute("type", "radio");
	});

	it("calls onChange when clicked", () => {
		const onChange = vi.fn();
		const { getByText } = render(<Radio name="x" value="a" label="A" onChange={onChange} />);
		fireEvent.click(getByText("A"));
		expect(onChange).toHaveBeenCalledTimes(1);
	});

	it("disabled attribute set", () => {
		const { getByRole } = render(<Radio name="x" value="a" label="A" disabled />);
		expect(getByRole("radio")).toBeDisabled();
	});
});

describe("RadioGroup", () => {
	it("renders role=radiogroup", () => {
		const { getByRole } = render(
			<RadioGroup name="x">
				<Radio value="a" label="A" />
			</RadioGroup>,
		);
		expect(getByRole("radiogroup")).toBeInTheDocument();
	});

	it("propagates name to children", () => {
		const { getByRole } = render(
			<RadioGroup name="status">
				<Radio value="a" label="A" />
			</RadioGroup>,
		);
		expect(getByRole("radio")).toHaveAttribute("name", "status");
	});

	it("controlled: only the matching value is checked", () => {
		const { getByLabelText } = render(
			<RadioGroup name="x" value="b">
				<Radio value="a" label="A" />
				<Radio value="b" label="B" />
				<Radio value="c" label="C" />
			</RadioGroup>,
		);
		expect((getByLabelText("A") as HTMLInputElement).checked).toBe(false);
		expect((getByLabelText("B") as HTMLInputElement).checked).toBe(true);
		expect((getByLabelText("C") as HTMLInputElement).checked).toBe(false);
	});

	it("onChange receives the clicked value", () => {
		const onChange = vi.fn();
		const { getByText } = render(
			<RadioGroup name="x" value="a" onChange={onChange}>
				<Radio value="a" label="A" />
				<Radio value="b" label="B" />
			</RadioGroup>,
		);
		fireEvent.click(getByText("B"));
		expect(onChange).toHaveBeenCalledTimes(1);
		expect(onChange.mock.calls[0]?.[0]).toBe("b");
	});

	it("end-to-end controlled flow updates selection", () => {
		function Harness() {
			const [v, setV] = useState("a");
			return (
				<RadioGroup name="x" value={v} onChange={(next) => setV(next)}>
					<Radio value="a" label="A" />
					<Radio value="b" label="B" />
				</RadioGroup>
			);
		}
		const { getByLabelText, getByText } = render(<Harness />);
		expect((getByLabelText("A") as HTMLInputElement).checked).toBe(true);
		fireEvent.click(getByText("B"));
		expect((getByLabelText("B") as HTMLInputElement).checked).toBe(true);
		expect((getByLabelText("A") as HTMLInputElement).checked).toBe(false);
	});
});

describe("RadioGroup options", () => {
	it("disables every radio when the group is disabled", () => {
		const { getAllByRole, getByRole } = render(
			<RadioGroup name="g" disabled>
				<Radio value="a" label="A" />
				<Radio value="b" label="B" />
			</RadioGroup>,
		);
		for (const radio of getAllByRole("radio")) expect(radio).toBeDisabled();
		expect(getByRole("radiogroup")).toHaveAttribute("aria-disabled", "true");
	});

	it("keeps a single disabled radio disabled in an enabled group", () => {
		const { getByLabelText } = render(
			<RadioGroup name="g">
				<Radio value="a" label="A" />
				<Radio value="b" label="B" disabled />
			</RadioGroup>,
		);
		expect(getByLabelText("A")).not.toBeDisabled();
		expect(getByLabelText("B")).toBeDisabled();
	});

	it("marks each radio when the group has an error", () => {
		const { getAllByRole, getByRole } = render(
			<RadioGroup name="g" errorMessage="Choose one">
				<Radio value="a" label="A" />
				<Radio value="b" label="B" />
			</RadioGroup>,
		);
		for (const radio of getAllByRole("radio")) expect(radio.dataset.error).toBe("true");
		expect(getByRole("radiogroup")).toHaveAttribute("aria-invalid", "true");
		expect(getByRole("alert")).toHaveTextContent("Choose one");
	});

	it("lays the options out in a wrapping row when horizontal", () => {
		const { getByRole } = render(
			<RadioGroup name="g" orientation="horizontal">
				<Radio value="a" label="A" />
			</RadioGroup>,
		);
		const group = getByRole("radiogroup");
		expect(group).toHaveAttribute("aria-orientation", "horizontal");
		// The layout itself is .ds-atom-radiogroup[data-orient] in primitives.css.
		expect(group).toHaveAttribute("data-orient", "horizontal");
		expect(group.getAttribute("style")).toBeNull();
	});

	it("leaves the ring unstyled inline, so the sheet draws it", () => {
		const { container } = render(<Radio name="x" value="a" label="A" />);
		expect(container.querySelector(".ds-atom-radio-box")?.getAttribute("style")).toBeNull();
	});
});
