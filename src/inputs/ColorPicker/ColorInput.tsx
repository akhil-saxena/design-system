import { type CSSProperties, type ChangeEvent, type ReactNode, useEffect, useState } from "react";
import { TextInput } from "../TextInput";
import { isPartialHex, normalizeHex } from "./normalizeHex";

export interface ColorInputProps {
	/** Controlled hex value, e.g. '#f59e0b'. Optional — uncontrolled if absent. */
	value?: string;
	/**
	 * Called with the canonical 6-digit hex whenever the typed text resolves to a
	 * colour. Shorthand and hash-less input are normalised first, so a consumer
	 * always receives `#rrggbb`.
	 */
	onChange?: (hex: string) => void;
	/** Initial hex when uncontrolled. @default '#f59e0b' */
	defaultValue?: string;
	/** Visible label, wired to the field via `htmlFor`/`id`. */
	label?: ReactNode;
	/** Supporting text under the field. */
	hint?: ReactNode;
	/** Disables the field. */
	disabled?: boolean;
	/** Additional className applied to the root wrapper. */
	className?: string;
	/** Inline styles applied to the root wrapper. */
	style?: CSSProperties;
	/** Test hook on the root element. */
	"data-testid"?: string;
	/** Applies the error state. Implied by `errorMessage`. Also set automatically
	 *  when the typed text cannot become a colour. */
	error?: boolean;
	/** Validation message under the field; sets `aria-invalid` and is announced. */
	errorMessage?: ReactNode;
}

/**
 * Compact inline colour field — swatch plus a hex text field. No popover and no
 * full picker; designed to sit in a form row beside other inline fields.
 *
 * Composes the design system's own TextInput rather than a bare `<input>`, so it
 * inherits the field chrome, focus ring, error state and label wiring instead of
 * reimplementing them. (It previously rendered a raw input carrying
 * `className="ds-input"` — a class that does not exist in the stylesheet, the
 * real one being `.ds-atom-input` — so the field was completely unstyled.)
 */
export function ColorInput({
	value,
	onChange,
	defaultValue = "#f59e0b",
	label,
	hint,
	disabled,
	className,
	style,
	"data-testid": testId,
	error,
	errorMessage,
}: ColorInputProps) {
	const initial = normalizeHex(value ?? defaultValue) ?? "#f59e0b";
	// `color` is the resolved swatch colour; `text` is exactly what the user typed,
	// so the field never fights the cursor while a partial value is in flight.
	const [color, setColor] = useState<string>(initial);
	const [text, setText] = useState<string>(initial);

	useEffect(() => {
		if (value === undefined) return;
		const next = normalizeHex(value);
		if (!next) return;
		setColor(next);
		// Leave the text alone when the parent is only echoing what it already says,
		// or a controlled field rewrites itself mid-typing ("#00f" became "#0000ff").
		setText((typed) => (normalizeHex(typed) === next ? typed : next));
	}, [value]);

	function handleChange(e: ChangeEvent<HTMLInputElement>) {
		const next = e.target.value;
		setText(next);
		const parsed = normalizeHex(next);
		if (!parsed) return;
		setColor(parsed);
		onChange?.(parsed);
	}

	// Only flag an error once the value can no longer become a colour — otherwise
	// every intermediate keystroke ("#f") would render as invalid.
	// A consumer-supplied error (or message) counts as invalid too — the field can
	// be well-formed hex and still be rejected by the form it lives in.
	const invalid =
		(text.trim() !== "" && !normalizeHex(text) && !isPartialHex(text)) ||
		Boolean(error) ||
		Boolean(errorMessage);

	return (
		<div
			className={["ds-atom-colorinput", className].filter(Boolean).join(" ")}
			style={style}
			data-testid={testId}
		>
			<TextInput
				label={label}
				hint={hint}
				// TextInput owns the whole label/hint/error scaffold, so the message is
				// handed straight to it rather than re-rendered here.
				errorMessage={errorMessage}
				value={text}
				onChange={handleChange}
				// Tidy to the canonical form once typing is over, never during it.
				onBlur={() => setText((typed) => normalizeHex(typed) ?? typed)}
				error={invalid}
				disabled={disabled}
				spellCheck={false}
				autoComplete="off"
				// Swatch as a leading affix, so it sits inside the field chrome and
				// inherits the focus ring rather than floating beside it.
				icon={
					<span
						className="ds-atom-colorinput-swatch"
						style={{ background: color }}
						// The hex text beside it already conveys the value; announcing the
						// swatch too would just repeat it.
						aria-hidden="true"
						data-testid={testId ? `${testId}-swatch` : undefined}
					/>
				}
				aria-label={label ? undefined : "Colour hex"}
				data-testid={testId ? `${testId}-input` : undefined}
			/>
		</div>
	);
}
