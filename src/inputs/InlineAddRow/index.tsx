import { type CSSProperties, type KeyboardEvent, forwardRef, useRef, useState } from "react";
import { Plus } from "../../icons";
import { TextInput } from "../TextInput";

export interface InlineAddRowProps {
	/** Text of the dashed trigger, and the placeholder of the field it opens. */
	placeholder?: string;
	/** Called with the trimmed text when the user presses Enter. */
	onSave: (value: string) => void;
	/** Keyboard hint shown at the right edge of the open field. Hidden on touch devices. */
	kbdHint?: string;
	/** Most characters the field accepts. */
	maxLength?: number;
	/** Dims the trigger and stops it opening. */
	disabled?: boolean;
	className?: string;
	style?: CSSProperties;
}

/**
 * InlineAddRow — a dashed "add" row that opens into a text field. Use it for "add
 * a question / note / person / row", where a full form is too much.
 *
 * - **Enter** saves the trimmed text (`onSave`) and leaves the field open and empty,
 *   so several items can be added one after another.
 * - **Escape** closes the field, discards the text and returns focus to the row.
 * - **Leaving the field** closes it when it is empty. With text in it the field
 *   stays open and keeps the text: it used to discard it, so a click anywhere
 *   else threw away what had just been typed.
 *
 * @example
 * <InlineAddRow placeholder="Add a question…" onSave={(t) => addQuestion(t)} />
 */
export const InlineAddRow = forwardRef<HTMLDivElement, InlineAddRowProps>(function InlineAddRow(
	{
		placeholder = "Add…",
		onSave,
		kbdHint = "↵ · Esc",
		maxLength,
		disabled = false,
		className,
		style,
	},
	ref,
) {
	const [active, setActive] = useState(false);
	const [value, setValue] = useState("");
	const inputRef = useRef<HTMLInputElement>(null);
	const triggerRef = useRef<HTMLButtonElement>(null);

	const save = () => {
		const trimmed = value.trim();
		if (!trimmed) return;
		onSave(trimmed);
		// Stay open and focused for the next item.
		setValue("");
	};
	const close = () => {
		setValue("");
		setActive(false);
		// The field is unmounting; without this, focus would fall to <body>.
		requestAnimationFrame(() => triggerRef.current?.focus());
	};
	const open = () => {
		setActive(true);
		requestAnimationFrame(() => inputRef.current?.focus());
	};
	const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
		if (e.key === "Enter") {
			e.preventDefault();
			save();
		}
		if (e.key === "Escape") {
			e.preventDefault();
			close();
		}
	};

	return (
		<div
			ref={ref}
			className={`ds-atom-inline-add${className ? ` ${className}` : ""}`}
			data-active={active}
			style={style}
		>
			{active ? (
				<div className="ds-atom-inline-add-field">
					<TextInput
						ref={inputRef}
						type="text"
						value={value}
						maxLength={maxLength}
						onChange={(e) => setValue(e.target.value)}
						onKeyDown={onKeyDown}
						onBlur={() => {
							if (value.trim() === "") {
								setValue("");
								setActive(false);
							}
						}}
						placeholder={placeholder}
						aria-label={placeholder}
						className="ds-atom-inline-add-input"
						data-testid="inlineaddrow-input"
					/>
					<span aria-hidden="true" className="ds-atom-inline-add-hint">
						{kbdHint}
					</span>
				</div>
			) : (
				<button
					ref={triggerRef}
					type="button"
					className="ds-atom-inline-add-trigger"
					disabled={disabled}
					onClick={open}
				>
					<Plus size={14} aria-hidden="true" />
					<span>{placeholder}</span>
				</button>
			)}
		</div>
	);
});
