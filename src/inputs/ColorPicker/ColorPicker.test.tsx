import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { ColorPicker } from "./index";

/** The hex field, addressed by its test hook rather than a CSS class. */
const hexField = () => screen.getByTestId("colorpicker-hex") as HTMLInputElement;

describe("ColorPicker", () => {
	it("renders with default amber color", () => {
		const { container } = render(<ColorPicker />);
		expect(container.querySelector(".ds-atom-colorpicker")).not.toBeNull();
	});

	it("renders 10 preset swatches", () => {
		const { container } = render(<ColorPicker />);
		expect(container.querySelectorAll(".ds-atom-colorpicker-swatch").length).toBe(10);
	});

	it("renders 3 tonal strips with 8 cells each (24 total)", () => {
		const { container } = render(<ColorPicker />);
		expect(container.querySelectorAll(".ds-atom-colorpicker-cell").length).toBe(24);
	});

	it("clicking a preset swatch fires onChange with that hex", () => {
		const onChange = vi.fn();
		const { container } = render(<ColorPicker onChange={onChange} />);
		const swatches = container.querySelectorAll<HTMLButtonElement>(".ds-atom-colorpicker-swatch");
		fireEvent.click(swatches[1] as HTMLButtonElement); // '#ef4444'
		expect(onChange).toHaveBeenCalledWith("#ef4444");
	});

	it("clicking a tonal cell fires onChange with that hex", () => {
		const onChange = vi.fn();
		const { container } = render(<ColorPicker onChange={onChange} />);
		const cells = container.querySelectorAll<HTMLButtonElement>(".ds-atom-colorpicker-cell");
		fireEvent.click(cells[0] as HTMLButtonElement); // first amber cell '#fef3c7'
		expect(onChange).toHaveBeenCalledWith("#fef3c7");
	});

	it("hex input shows current color", () => {
		render(<ColorPicker value="#3b82f6" />);
		expect(hexField().value).toBe("#3b82f6");
	});

	it("does not emit while the hex is still incomplete", () => {
		const onChange = vi.fn();
		render(<ColorPicker onChange={onChange} value="#ff0000" />);
		fireEvent.change(hexField(), { target: { value: "#ff" } });
		expect(onChange).not.toHaveBeenCalled();
	});

	it("valid hex input updates color via onChange", () => {
		const onChange = vi.fn();
		render(<ColorPicker onChange={onChange} />);
		fireEvent.change(hexField(), { target: { value: "#abcdef" } });
		expect(onChange).toHaveBeenCalledWith("#abcdef");
	});

	// Previously "#abc" was treated as partial and silently dropped. It is valid
	// CSS shorthand and now expands, which is the reported bug.
	it("expands shorthand and hash-less hex instead of ignoring it", () => {
		for (const [typed, expected] of [
			["#abc", "#aabbcc"],
			["abcdef", "#abcdef"],
		] as const) {
			const onChange = vi.fn();
			const { unmount } = render(<ColorPicker onChange={onChange} />);
			fireEvent.change(hexField(), { target: { value: typed } });
			expect(onChange, `${typed} should emit ${expected}`).toHaveBeenCalledWith(expected);
			unmount();
		}
	});

	it("alpha input shows 100% by default and is readonly", () => {
		render(<ColorPicker />);
		const alpha = screen.getByTestId("colorpicker-alpha") as HTMLInputElement;
		expect(alpha.value).toBe("100%");
		expect(alpha.readOnly).toBe(true);
	});

	it("selected preset shows 2.5px ink border", () => {
		const { container } = render(<ColorPicker value="#f59e0b" />);
		const swatches = container.querySelectorAll<HTMLButtonElement>(".ds-atom-colorpicker-swatch");
		expect((swatches[0] as HTMLButtonElement).style.border).toContain("2.5px solid var(--ink)");
	});

	it("renders gradient canvas with role=slider", () => {
		const { container } = render(<ColorPicker />);
		const canvas = container.querySelector(".ds-atom-colorpicker-canvas");
		expect(canvas?.getAttribute("role")).toBe("slider");
		expect(canvas?.getAttribute("tabindex")).toBe("0");
	});

	it("renders hue + opacity sliders with role=slider", () => {
		const { container } = render(<ColorPicker />);
		const sliders = container.querySelectorAll('[role="slider"]');
		expect(sliders.length).toBe(3); // canvas + hue + opacity
	});

	it("controlled value changes update display", () => {
		const { container, rerender } = render(<ColorPicker value="#ff0000" />);
		rerender(<ColorPicker value="#3b82f6" />);
		const swatches = container.querySelectorAll<HTMLButtonElement>(".ds-atom-colorpicker-swatch");
		const blueSwatch = swatches[2] as HTMLButtonElement; // '#3b82f6' is index 2
		expect(blueSwatch.style.border).toContain("2.5px solid var(--ink)");
	});

	// --- Keyboard accessibility (WCAG 2.1.1) ---

	it("hue slider ArrowRight increases hue and emits a new color", () => {
		const onChange = vi.fn();
		const { container } = render(<ColorPicker onChange={onChange} value="#ff0000" />);
		const hue = container.querySelector(".ds-atom-colorpicker-huebar") as HTMLElement;
		const before = Number(hue.getAttribute("aria-valuenow"));
		fireEvent.keyDown(hue, { key: "ArrowRight" });
		expect(onChange).toHaveBeenCalledTimes(1);
		expect(Number(hue.getAttribute("aria-valuenow"))).toBe(before + 1);
	});

	it("hue slider Shift+ArrowRight moves by 10", () => {
		const { container } = render(<ColorPicker value="#ff0000" />);
		const hue = container.querySelector(".ds-atom-colorpicker-huebar") as HTMLElement;
		const before = Number(hue.getAttribute("aria-valuenow"));
		fireEvent.keyDown(hue, { key: "ArrowRight", shiftKey: true });
		expect(Number(hue.getAttribute("aria-valuenow"))).toBe(before + 10);
	});

	it("hue slider Home/End jump to min/max", () => {
		const { container } = render(<ColorPicker value="#00ff00" />);
		const hue = container.querySelector(".ds-atom-colorpicker-huebar") as HTMLElement;
		fireEvent.keyDown(hue, { key: "End" });
		expect(Number(hue.getAttribute("aria-valuenow"))).toBe(360);
		fireEvent.keyDown(hue, { key: "Home" });
		expect(Number(hue.getAttribute("aria-valuenow"))).toBe(0);
	});

	it("opacity slider ArrowLeft decreases opacity and PageDown drops by 10", () => {
		const { container } = render(<ColorPicker value="#ff0000" />);
		const op = container.querySelector(".ds-atom-colorpicker-opacitybar") as HTMLElement;
		expect(Number(op.getAttribute("aria-valuenow"))).toBe(100);
		fireEvent.keyDown(op, { key: "ArrowLeft" });
		expect(Number(op.getAttribute("aria-valuenow"))).toBe(99);
		fireEvent.keyDown(op, { key: "PageDown" });
		expect(Number(op.getAttribute("aria-valuenow"))).toBe(89);
	});

	it("canvas ArrowUp changes brightness and emits", () => {
		const onChange = vi.fn();
		const { container } = render(<ColorPicker onChange={onChange} value="#7f0000" />);
		const canvas = container.querySelector(".ds-atom-colorpicker-canvas") as HTMLElement;
		fireEvent.keyDown(canvas, { key: "ArrowUp" });
		expect(onChange).toHaveBeenCalledTimes(1);
		// brightness up on a pure-red base yields a brighter red
		expect(onChange.mock.calls[0]![0]).toMatch(/^#[0-9a-f]{6}$/i);
	});

	it("unhandled keys (Tab) are ignored on sliders", () => {
		const onChange = vi.fn();
		const { container } = render(<ColorPicker onChange={onChange} value="#ff0000" />);
		const hue = container.querySelector(".ds-atom-colorpicker-huebar") as HTMLElement;
		fireEvent.keyDown(hue, { key: "Tab" });
		expect(onChange).not.toHaveBeenCalled();
	});

	// --- Alpha is emitted, not silently dropped ---

	it("emits 8-digit hex with alpha when opacity is reduced", () => {
		const onChange = vi.fn();
		const { container } = render(<ColorPicker onChange={onChange} value="#ff0000" />);
		const op = container.querySelector(".ds-atom-colorpicker-opacitybar") as HTMLElement;
		fireEvent.keyDown(op, { key: "Home" }); // opacity -> 0
		expect(onChange).toHaveBeenLastCalledWith("#ff000000");
	});

	it("emits opaque 6-digit hex when opacity is full (preserves contract)", () => {
		const onChange = vi.fn();
		const { container } = render(<ColorPicker onChange={onChange} value="#ff0000" />);
		const swatches = container.querySelectorAll<HTMLButtonElement>(".ds-atom-colorpicker-swatch");
		fireEvent.click(swatches[2] as HTMLButtonElement); // '#3b82f6', opacity still 100
		expect(onChange).toHaveBeenLastCalledWith("#3b82f6");
	});

	it("composes current alpha onto a newly picked base color", () => {
		const onChange = vi.fn();
		const { container } = render(<ColorPicker onChange={onChange} value="#ff0000" />);
		const op = container.querySelector(".ds-atom-colorpicker-opacitybar") as HTMLElement;
		fireEvent.keyDown(op, { key: "Home" }); // opacity -> 0
		const swatches = container.querySelectorAll<HTMLButtonElement>(".ds-atom-colorpicker-swatch");
		fireEvent.click(swatches[2] as HTMLButtonElement); // '#3b82f6'
		expect(onChange).toHaveBeenLastCalledWith("#3b82f600");
	});
});

describe("ColorPicker — controlled contract", () => {
	/** The swatch is the element that paints the committed colour unblended. */
	function swatchColor(): string {
		return screen.getByTestId("colorpicker-swatch").style.background;
	}

	it("keeps displaying the parent's value when the parent rejects a change", () => {
		// A controlled parent may clamp or veto: it receives onChange, declines, and
		// re-renders with the same `value`. The picker used to copy every change into
		// local state and re-sync only when `value` itself changed — so a veto
		// produced no state change, no sync, and the canvas was left painting a
		// colour the parent had explicitly refused.
		function Vetoing() {
			return <ColorPicker value="#ff0000" onChange={() => {}} />;
		}
		render(<Vetoing />);
		fireEvent.change(screen.getByLabelText(/hex/i), { target: { value: "#00ff00" } });

		expect(swatchColor()).toContain("255, 0, 0");
	});

	it("follows the parent when the parent accepts", () => {
		function Accepting() {
			const [color, setColor] = useState("#ff0000");
			return <ColorPicker value={color} onChange={setColor} />;
		}
		render(<Accepting />);
		fireEvent.change(screen.getByLabelText(/hex/i), { target: { value: "#00ff00" } });

		expect(swatchColor()).toContain("0, 255, 0");
	});

	it("lets a shorthand hex be typed without the field rewriting itself", () => {
		// `#00f` is already a valid colour, so it commits — but the field must keep
		// showing what was typed, or the caret jumps and `#00ff00` can never be
		// finished. This is why `hex` is local state synced from `value`, not derived
		// from the committed colour.
		render(<ColorPicker defaultValue="#ff0000" />);
		const hexField = screen.getByLabelText(/hex/i) as HTMLInputElement;

		fireEvent.change(hexField, { target: { value: "#00f" } });
		expect(hexField.value).toBe("#00f");
	});
});

describe("ColorPicker — controlled round trip", () => {
	function Accepting({ start, spy }: { start: string; spy?: (c: string) => void }) {
		const [color, setColor] = useState(start);
		return (
			<ColorPicker
				value={color}
				onChange={(next) => {
					spy?.(next);
					setColor(next);
				}}
			/>
		);
	}
	const opacityBar = (container: HTMLElement) =>
		container.querySelector(".ds-atom-colorpicker-opacitybar") as HTMLElement;

	it("keeps emitting a valid colour as opacity changes more than once", () => {
		const spy = vi.fn();
		const { container } = render(<Accepting start="#ff0000" spy={spy} />);
		fireEvent.keyDown(opacityBar(container), { key: "ArrowLeft" });
		fireEvent.keyDown(opacityBar(container), { key: "ArrowLeft" });
		fireEvent.keyDown(opacityBar(container), { key: "PageDown" });

		for (const [emitted] of spy.mock.calls) {
			expect(emitted).toMatch(/^#[0-9a-f]{6}([0-9a-f]{2})?$/);
		}
		expect(spy.mock.calls.at(-1)?.[0].slice(0, 7)).toBe("#ff0000");
	});

	it("returns to a 6-digit colour at full opacity", () => {
		const spy = vi.fn();
		const { container } = render(<Accepting start="#ff0000" spy={spy} />);
		fireEvent.keyDown(opacityBar(container), { key: "ArrowLeft" });
		fireEvent.keyDown(opacityBar(container), { key: "End" });
		expect(spy.mock.calls.at(-1)?.[0]).toBe("#ff0000");
	});

	it("reads the opacity carried by an 8-digit value", () => {
		const { container } = render(<ColorPicker value="#ff000080" onChange={() => {}} />);
		expect(opacityBar(container)).toHaveAttribute("aria-valuenow", "50");
	});

	it("lets a full hex be typed through a shorthand", () => {
		render(<Accepting start="#ff0000" />);
		const hexField = screen.getByLabelText(/hex/i) as HTMLInputElement;
		for (const typed of ["#00f", "#00ff", "#00ff0", "#00ff00"]) {
			fireEvent.change(hexField, { target: { value: typed } });
			expect(hexField.value).toBe(typed);
		}
	});

	it("accepts a shorthand value without breaking the canvas", () => {
		const { container } = render(<ColorPicker value="#f00" onChange={() => {}} />);
		expect(container.innerHTML).not.toContain("NaN");
	});
});

describe("ColorPicker — layout and selection", () => {
	it("lays ten presets out as two even rows, and up to eight as one", () => {
		const grid = (presets?: string[]) => {
			const { container, unmount } = render(<ColorPicker presets={presets} />);
			const columns = container.querySelector(".ds-atom-colorpicker-swatch")?.parentElement?.style
				.gridTemplateColumns;
			unmount();
			return columns;
		};
		expect(grid()).toBe("repeat(5, 1fr)");
		expect(grid(["#111111", "#222222", "#333333"])).toBe("repeat(3, 1fr)");
		expect(grid(Array.from({ length: 12 }, (_, i) => `#0000${(i + 16).toString(16)}`))).toBe(
			"repeat(6, 1fr)",
		);
	});

	it("shows a preset as selected however its hex is written", () => {
		render(<ColorPicker value="#ff0000" onChange={() => {}} presets={["#F00", "#00FF00"]} />);
		const red = screen.getByRole("button", { name: "Color #F00" });
		expect(red).toHaveAttribute("aria-pressed", "true");
		expect(red.style.border).toContain("2.5px");
	});

	it("keeps the bar thumbs inside their tracks at both ends", () => {
		const { container } = render(<ColorPicker value="#ff000000" onChange={() => {}} />);
		const thumb = (cls: string) =>
			container.querySelector<HTMLElement>(`.${cls} .ds-atom-colorpicker-thumb`)?.style.left;
		// Opacity 0: half a thumb in from the left edge. Hue 0 likewise.
		expect(thumb("ds-atom-colorpicker-opacitybar")).toBe("calc(0% + 7.00px)");
		expect(thumb("ds-atom-colorpicker-huebar")).toBe("calc(0% + 7.00px)");
	});

	it("states both values of the canvas for a screen reader", () => {
		render(<ColorPicker value="#ff0000" onChange={() => {}} />);
		expect(screen.getByRole("slider", { name: "Saturation and brightness" })).toHaveAttribute(
			"aria-valuetext",
			"Saturation 100%, brightness 100%",
		);
	});
});
