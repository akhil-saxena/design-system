import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { InlineAddRow } from "./index";

describe("InlineAddRow", () => {
	it("renders the dashed trigger with the placeholder", () => {
		render(<InlineAddRow placeholder="Add a question…" onSave={() => {}} />);
		expect(screen.getByRole("button", { name: "Add a question…" })).toBeTruthy();
	});

	it("expands to an input on click and saves the trimmed value on Enter", () => {
		const onSave = vi.fn();
		render(<InlineAddRow placeholder="Add…" onSave={onSave} />);
		fireEvent.click(screen.getByRole("button"));
		const input = screen.getByRole("textbox");
		fireEvent.change(input, { target: { value: "  hello  " } });
		fireEvent.keyDown(input, { key: "Enter" });
		expect(onSave).toHaveBeenCalledWith("hello");
	});

	it("discards on Escape without saving and returns to the trigger", () => {
		const onSave = vi.fn();
		render(<InlineAddRow placeholder="Add…" onSave={onSave} />);
		fireEvent.click(screen.getByRole("button"));
		const input = screen.getByRole("textbox");
		fireEvent.change(input, { target: { value: "draft" } });
		fireEvent.keyDown(input, { key: "Escape" });
		expect(onSave).not.toHaveBeenCalled();
		expect(screen.getByRole("button")).toBeTruthy();
	});

	it("does not save empty / whitespace-only input", () => {
		const onSave = vi.fn();
		render(<InlineAddRow onSave={onSave} />);
		fireEvent.click(screen.getByRole("button"));
		const input = screen.getByRole("textbox");
		fireEvent.change(input, { target: { value: "   " } });
		fireEvent.keyDown(input, { key: "Enter" });
		expect(onSave).not.toHaveBeenCalled();
	});

	it("stays open and empty after a save, ready for the next item", () => {
		const onSave = vi.fn();
		render(<InlineAddRow onSave={onSave} />);
		fireEvent.click(screen.getByRole("button"));
		const input = screen.getByRole("textbox") as HTMLInputElement;
		fireEvent.change(input, { target: { value: "first" } });
		fireEvent.keyDown(input, { key: "Enter" });
		expect((screen.getByRole("textbox") as HTMLInputElement).value).toBe("");
		fireEvent.change(screen.getByRole("textbox"), { target: { value: "second" } });
		fireEvent.keyDown(screen.getByRole("textbox"), { key: "Enter" });
		expect(onSave.mock.calls.map((c) => c[0])).toEqual(["first", "second"]);
	});

	it("keeps typed text when focus leaves, and closes when the field is empty", () => {
		render(<InlineAddRow onSave={() => {}} />);
		fireEvent.click(screen.getByRole("button"));
		fireEvent.change(screen.getByRole("textbox"), { target: { value: "half a thought" } });
		fireEvent.blur(screen.getByRole("textbox"));
		expect((screen.getByRole("textbox") as HTMLInputElement).value).toBe("half a thought");
		fireEvent.change(screen.getByRole("textbox"), { target: { value: "" } });
		fireEvent.blur(screen.getByRole("textbox"));
		expect(screen.queryByRole("textbox")).toBeNull();
	});

	it("does not open when disabled", () => {
		render(<InlineAddRow onSave={() => {}} disabled />);
		fireEvent.click(screen.getByRole("button"));
		expect(screen.queryByRole("textbox")).toBeNull();
	});
});
