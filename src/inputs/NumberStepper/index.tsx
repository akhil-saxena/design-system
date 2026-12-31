import { type CSSProperties, type ReactNode, forwardRef, useEffect, useState } from "react";
import { Minus, Plus } from "../../icons";
import { Field, useField } from "../Field";
import { IconButton } from "../IconButton";
export interface NumberStepperProps {
	/** Controlled numeric value. */
	value: number;
	/** Called with the clamped next value after each increment, decrement, or manual edit. */
	onChange: (next: number) => void;
	/** Minimum allowed value; decrement button disables at this boundary. */
	min?: number;
	/** Maximum allowed value; increment button disables at this boundary. */
	max?: number;
	/** Amount added or subtracted per button click.
	 * @default 1
	 */
	step?: number;
	/** Optional leading adornment (e.g. currency symbol) rendered before the value. */
	prefix?: ReactNode;
	/** Optional trailing adornment (e.g. unit label) rendered after the value. */
	suffix?: ReactNode;
	/** Custom display formatter called when the input is not focused; raw value shown while editing. */
	formatFn?: (value: number) => string;
	/** When true, disables all interaction including both buttons and the input. */
	disabled?: boolean;
	/** Visible label above the control, wired to the numeric field. */
	label?: ReactNode;
	/**
	 * Accessible label for the numeric field, when there is no visible `label`.
	 *
	 * Applied to the `<input>` itself. It previously landed on the wrapping
	 * `<div>`, whose implicit `generic` role prohibits naming — so it was
	 * discarded and the field reached assistive tech with no name at all.
	 *
	 * Defaults to `"Value"` so the field is never *unnamed*; always pass
	 * something meaningful ("Quantity", "Guests", "Price") in real usage.
	 *
	 * @default "Value"
	 */
	ariaLabel?: string;
	/** Additional className applied to the root wrapper element. */
	className?: string;
	/** Inline styles applied to the root wrapper element. */
	style?: CSSProperties;
	/** Helper text under the control, wired to `aria-describedby`. */
	hint?: ReactNode;
	/** Applies the error state. Implied by `errorMessage`. */
	error?: boolean;
	/** Validation message under the control; sets `aria-invalid` and is announced. */
	errorMessage?: ReactNode;
}

function decimalPlaces(n: number): number {
	const text = String(n);
	if (text.includes("e-")) return Number(text.split("e-")[1]);
	return text.split(".")[1]?.length ?? 0;
}

/** Round away binary drift, so 0.2 + 0.1 is 0.3 and not 0.30000000000000004. */
function roundToPrecision(result: number, value: number, step: number): number {
	const places = Math.min(Math.max(decimalPlaces(value), decimalPlaces(step)), 12);
	return Number(result.toFixed(places));
}

/**
 * Read what was typed. A lone comma is a decimal separator ("1,5" is 1.5, as typed on
 * many European keyboards). Returns null when there is no number in the text.
 */
function parseNumber(text: string): number | null {
	const trimmed = text.trim();
	const withPoint = trimmed.includes(".") ? trimmed.replace(/,/g, "") : trimmed.replace(",", ".");

	const direct = Number(withPoint);
	if (withPoint !== "" && Number.isFinite(direct)) return direct;

	const digitsOnly = Number.parseFloat(withPoint.replace(/[^0-9.\-]/g, ""));
	return Number.isNaN(digitsOnly) ? null : digitsOnly;
}

function clamp(v: number, min?: number, max?: number) {
	let next = v;
	if (typeof min === "number") next = Math.max(min, next);
	if (typeof max === "number") next = Math.min(max, next);
	return next;
}

export const NumberStepper = forwardRef<HTMLInputElement, NumberStepperProps>(
	function NumberStepper(
		{
			value,
			onChange,
			min,
			max,
			step = 1,
			prefix,
			suffix,
			formatFn,
			disabled,
			label,
			ariaLabel = "Value",
			className,
			style,
			hint,
			error,
			errorMessage,
		},
		ref,
	) {
		const wiring = useField({ error, errorMessage, hint });
		const [focused, setFocused] = useState(false);
		const [buffer, setBuffer] = useState(String(value));

		useEffect(() => {
			if (!focused) setBuffer(String(value));
		}, [value, focused]);

		const display = focused ? buffer : formatFn ? formatFn(value) : String(value);

		// The buffer is what a focused field shows, so a step taken from the keyboard has
		// to update it too. It used to change only the parent's value: the field kept
		// showing the old number, and leaving it committed that stale text back.
		const stepBy = (direction: 1 | -1) => {
			if (disabled) return;
			const next = clamp(roundToPrecision(value + direction * step, value, step), min, max);
			setBuffer(String(next));
			if (next !== value) onChange(next);
		};
		const dec = () => stepBy(-1);
		const inc = () => stepBy(1);

		const commit = () => {
			const parsed = parseNumber(buffer);
			const next = parsed === null ? value : clamp(parsed, min, max);
			setFocused(false);
			setBuffer(String(next));
			if (next !== value) onChange(next);
		};

		const decDisabled = disabled || (typeof min === "number" && value <= min);
		const incDisabled = disabled || (typeof max === "number" && value >= max);

		const control = (
			// `aria-label` used to sit here, on a role-less <div> — a generic role,
			// which prohibits naming, so it was discarded. The numeric <input> below
			// was therefore completely unnamed. The name now goes on the input, which
			// is the control the user actually lands on.
			<div
				className={`ds-atom-stepper${className ? ` ${className}` : ""}`}
				data-error={wiring.invalid ? "true" : undefined}
				data-disabled={disabled ? "true" : undefined}
				style={style}
			>
				<IconButton
					size="sm"
					className="ds-atom-stepper-btn"
					onClick={dec}
					disabled={decDisabled}
					label="Decrement"
					icon={<Minus size={14} strokeWidth={2.5} />}
				/>
				<div className="ds-atom-stepper-display">
					{prefix != null && <span className="ds-atom-stepper-affix">{prefix}</span>}
					<input
						ref={ref}
						className="ds-atom-stepper-input"
						type="text"
						inputMode="decimal"
						// A spinbutton, with its value and limits: as a plain textbox it
						// announced the formatted text ("50%") and nothing about the range
						// or that the arrow keys step it.
						role="spinbutton"
						aria-valuenow={value}
						aria-valuemin={min}
						aria-valuemax={max}
						aria-valuetext={formatFn ? formatFn(value) : undefined}
						// A visible label names the field through <label for>.
						aria-label={label ? undefined : ariaLabel}
						// Sized to its text (the font is monospaced), so a long number
						// widens the control and is never cut off.
						size={Math.max(display.length, 3)}
						id={wiring.controlId}
						aria-invalid={wiring.invalid || undefined}
						aria-describedby={wiring.describedBy}
						value={display}
						disabled={disabled}
						onFocus={() => {
							setFocused(true);
							setBuffer(String(value));
						}}
						onChange={(e) => setBuffer(e.target.value)}
						onBlur={commit}
						onKeyDown={(e) => {
							if (e.key === "Enter") {
								e.preventDefault();
								// Blur commits. Calling commit() here as well fired onChange twice.
								const input = e.currentTarget as HTMLInputElement;
								if (document.activeElement === input) input.blur();
								else commit();
							} else if (e.key === "ArrowUp") {
								e.preventDefault();
								inc();
							} else if (e.key === "ArrowDown") {
								e.preventDefault();
								dec();
							}
						}}
					/>
					{suffix != null && <span className="ds-atom-stepper-affix">{suffix}</span>}
				</div>
				<IconButton
					size="sm"
					className="ds-atom-stepper-btn"
					onClick={inc}
					disabled={incDisabled}
					label="Increment"
					icon={<Plus size={14} strokeWidth={2.5} />}
				/>
			</div>
		);

		if (!label && !hint && !errorMessage) return control;

		return (
			<Field label={label} hint={hint} errorMessage={errorMessage} wiring={wiring}>
				{control}
			</Field>
		);
	},
);
