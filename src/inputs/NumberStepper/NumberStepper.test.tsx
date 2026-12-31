import { fireEvent, render, screen } from "@testing-library/react";
import { createRef, useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { NumberStepper } from ".";
describe("NumberStepper", () => {
	it("renders the value in the input", () => {
		render(<NumberStepper value={5} onChange={() => {}} />);
		expect(screen.getByRole("spinbutton")).toHaveValue("5");
	});

	it("+ button calls onChange with value + step", () => {
		const fn = vi.fn();
		render(<NumberStepper value={5} onChange={fn} step={1} />);
		fireEvent.click(screen.getByLabelText("Increment"));
		expect(fn).toHaveBeenCalledWith(6);
	});

	it("− button calls onChange with value - step", () => {
		const fn = vi.fn();
		render(<NumberStepper value={5} onChange={fn} step={1} />);
		fireEvent.click(screen.getByLabelText("Decrement"));
		expect(fn).toHaveBeenCalledWith(4);
	});

	it("clamps at min - − button disabled when value <= min", () => {
		render(<NumberStepper value={0} onChange={() => {}} min={0} step={1} />);
		expect(screen.getByLabelText("Decrement")).toBeDisabled();
	});

	it("clamps at max - + button disabled when value >= max", () => {
		render(<NumberStepper value={100} onChange={() => {}} max={100} step={1} />);
		expect(screen.getByLabelText("Increment")).toBeDisabled();
	});

	it("formatFn output appears in display", () => {
		render(<NumberStepper value={50} onChange={() => {}} formatFn={(v) => `${v}%`} />);
		expect(screen.getByRole("spinbutton")).toHaveValue("50%");
	});

	it("disabled disables both buttons + input", () => {
		render(<NumberStepper value={5} onChange={() => {}} disabled />);
		expect(screen.getByLabelText("Decrement")).toBeDisabled();
		expect(screen.getByLabelText("Increment")).toBeDisabled();
		expect(screen.getByRole("spinbutton")).toBeDisabled();
	});

	it("step !== 1 increments by step", () => {
		const fn = vi.fn();
		render(<NumberStepper value={1000} onChange={fn} step={1000} />);
		fireEvent.click(screen.getByLabelText("Increment"));
		expect(fn).toHaveBeenCalledWith(2000);
	});

	it("forwards ref to internal input", () => {
		const ref = createRef<HTMLInputElement>();
		render(<NumberStepper ref={ref} value={5} onChange={() => {}} />);
		expect(ref.current).toBeInstanceOf(HTMLInputElement);
	});
});

describe("NumberStepper — keyboard and typing", () => {
	function Controlled({
		start,
		step = 1,
		spy,
	}: { start: number; step?: number; spy?: (n: number) => void }) {
		const [value, setValue] = useState(start);
		return (
			<NumberStepper
				value={value}
				step={step}
				onChange={(next) => {
					spy?.(next);
					setValue(next);
				}}
			/>
		);
	}

	it("shows arrow-key steps in the focused field and keeps them on blur", () => {
		render(<Controlled start={5} />);
		const input = screen.getByRole("spinbutton");
		fireEvent.focus(input);
		fireEvent.keyDown(input, { key: "ArrowUp" });
		fireEvent.keyDown(input, { key: "ArrowUp" });
		fireEvent.keyDown(input, { key: "ArrowUp" });
		expect(input).toHaveValue("8");
		fireEvent.blur(input);
		expect(input).toHaveValue("8");
	});

	it("steps by a decimal without binary drift", () => {
		const spy = vi.fn();
		render(<Controlled start={0.2} step={0.1} spy={spy} />);
		fireEvent.click(screen.getByLabelText("Increment"));
		expect(spy).toHaveBeenCalledWith(0.3);
	});

	it("reads a comma as the decimal separator", () => {
		const spy = vi.fn();
		render(<Controlled start={0} spy={spy} />);
		const input = screen.getByRole("spinbutton");
		fireEvent.focus(input);
		fireEvent.change(input, { target: { value: "1,5" } });
		fireEvent.blur(input);
		expect(spy).toHaveBeenCalledWith(1.5);
	});

	it("fires onChange once on Enter, and not at all when nothing changed", () => {
		const spy = vi.fn();
		render(<Controlled start={5} spy={spy} />);
		const input = screen.getByRole("spinbutton");

		fireEvent.focus(input);
		fireEvent.blur(input);
		expect(spy).not.toHaveBeenCalled();

		fireEvent.focus(input);
		fireEvent.change(input, { target: { value: "7" } });
		fireEvent.keyDown(input, { key: "Enter" });
		expect(spy).toHaveBeenCalledTimes(1);
		expect(spy).toHaveBeenCalledWith(7);
	});
});

describe("NumberStepper — semantics and states", () => {
	const percent = (n: number) => `${n}%`;

	it("is a spinbutton that reports its value, limits and formatted text", () => {
		render(<NumberStepper value={50} onChange={() => {}} min={0} max={100} formatFn={percent} />);
		const field = screen.getByRole("spinbutton");
		expect(field).toHaveAttribute("aria-valuenow", "50");
		expect(field).toHaveAttribute("aria-valuemin", "0");
		expect(field).toHaveAttribute("aria-valuemax", "100");
		expect(field).toHaveAttribute("aria-valuetext", "50%");
	});

	it("is named by a visible label in place of the default aria-label", () => {
		render(<NumberStepper value={2} onChange={() => {}} label="Guests" />);
		const field = screen.getByLabelText("Guests");
		expect(field).toHaveAttribute("role", "spinbutton");
		expect(field).not.toHaveAttribute("aria-label");
	});

	it("marks the control for the error and disabled styles", () => {
		const { container, rerender } = render(
			<NumberStepper value={0} onChange={() => {}} errorMessage="Required" />,
		);
		expect(container.querySelector(".ds-atom-stepper")).toHaveAttribute("data-error", "true");
		rerender(<NumberStepper value={0} onChange={() => {}} disabled />);
		expect(container.querySelector(".ds-atom-stepper")).toHaveAttribute("data-disabled", "true");
	});

	it("sizes the field to the text it shows", () => {
		render(<NumberStepper value={1250000} onChange={() => {}} formatFn={() => "1,250,000 kr"} />);
		expect(screen.getByRole("spinbutton")).toHaveAttribute("size", "12");
	});
});
