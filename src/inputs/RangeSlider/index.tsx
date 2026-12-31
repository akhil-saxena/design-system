import {
	type ChangeEvent,
	type InputHTMLAttributes,
	type ReactNode,
	forwardRef,
	useState,
} from "react";
import { Field, useField } from "../Field";

export interface RangeSliderProps
	extends Omit<
		InputHTMLAttributes<HTMLInputElement>,
		"type" | "value" | "onChange" | "min" | "max" | "step" | "disabled"
	> {
	/** Controlled numeric value of the slider thumb position. */
	value: number;
	/** Called on every thumb movement with the new numeric value and the native event. */
	onChange: (value: number, e: ChangeEvent<HTMLInputElement>) => void;
	/** Minimum selectable value.
	 * @default 0
	 */
	min?: number;
	/** Maximum selectable value.
	 * @default 100
	 */
	max?: number;
	/** Increment between selectable values.
	 * @default 1
	 */
	step?: number;
	/** Optional text label rendered above the track on the left side. */
	label?: string;
	/** Formats the current value displayed on the right side of the label row. */
	valueFormat?: (value: number) => string;
	/** When true, disables the slider and grays it out. */
	disabled?: boolean;
	/** Accessible label for the underlying `<input type="range">`; falls back to `label`. */
	ariaLabel?: string;
	/** Helper text under the control, wired to `aria-describedby`. */
	hint?: ReactNode;
	/** Applies the error-state styling. Implied by `errorMessage`. */
	error?: boolean;
	/** Validation message under the control; sets `aria-invalid` and is announced. */
	errorMessage?: ReactNode;
}

export const RangeSlider = forwardRef<HTMLInputElement, RangeSliderProps>(function RangeSlider(
	{
		value,
		onChange,
		min = 0,
		max = 100,
		step = 1,
		label,
		valueFormat,
		disabled,
		ariaLabel,
		hint,
		error,
		errorMessage,
		className,
		style,
		...rest
	},
	ref,
) {
	// While the pointer is down the user is driving the value continuously, and any
	// transition on the fill makes it trail the thumb — the thumb has no transition,
	// so the amber fill visibly lagged behind the knob for the whole drag. The glide
	// is still wanted for discrete changes (arrow keys, a programmatic set), so it
	// is suppressed only for the duration of the drag rather than deleted.
	const [dragging, setDragging] = useState(false);

	const wiring = useField({
		error,
		errorMessage,
		hint,
		id: rest.id,
		describedBy: rest["aria-describedby"],
	});
	const range = max - min;
	const pct = range > 0 ? Math.max(0, Math.min(100, ((value - min) / range) * 100)) : 0;
	// Where the thumb's centre sits. A native range thumb travels between the two
	// ends of the track minus half its own width, so it never overhangs. The drawn
	// thumb used `left: pct%`, which put its centre on the very edge at 0 and 100:
	// it overhung the track by 8px, and that half was outside the real input, so a
	// press on it did nothing. This is pct of (track − 16px), offset by 8px.
	const thumbCentre = `calc(${pct}% + ${(8 - pct * 0.16).toFixed(2)}px)`;

	const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
		const next = Number(e.target.value);
		onChange(next, e);
	};

	const control = (
		<div
			className={`ds-atom-range${className ? ` ${className}` : ""}`}
			style={style}
			data-disabled={disabled ? "true" : undefined}
			data-dragging={dragging ? "true" : undefined}
			data-error={wiring.invalid ? "true" : undefined}
		>
			{(label != null || valueFormat) && (
				<div className="ds-atom-range-label-row">
					{label != null && (
						// A real <label>, so a click on it focuses the slider.
						<label className="ds-atom-range-label" htmlFor={wiring.controlId}>
							{label}
						</label>
					)}
					{valueFormat && <span className="ds-atom-range-value">{valueFormat(value)}</span>}
				</div>
			)}
			<div className="ds-atom-range-track-wrap">
				<input
					ref={ref}
					type="range"
					className="ds-atom-range-input"
					min={min}
					max={max}
					step={step}
					value={value}
					onChange={handleChange}
					// What a screen reader says for the value: the formatted text, not the
					// bare number, when a format is given ("75%", "$120k").
					aria-valuetext={valueFormat ? valueFormat(value) : undefined}
					onPointerDown={() => setDragging(true)}
					// pointerup fires on the input; pointercancel covers a drag interrupted
					// by a scroll gesture or the pointer leaving the window, which would
					// otherwise strand the flag on and disable the glide permanently.
					onPointerUp={() => setDragging(false)}
					onPointerCancel={() => setDragging(false)}
					onLostPointerCapture={() => setDragging(false)}
					disabled={disabled}
					aria-label={ariaLabel ?? label}
					// `rest` first, so a caller's aria-describedby is merged with the hint
					// and error ids (through useField above) instead of replacing them.
					{...rest}
					id={wiring.controlId}
					aria-invalid={wiring.invalid || undefined}
					aria-describedby={wiring.describedBy}
				/>
				<div className="ds-atom-range-track" aria-hidden="true">
					<div className="ds-atom-range-fill" style={{ width: thumbCentre }} />
				</div>
				<div className="ds-atom-range-thumb" style={{ left: thumbCentre }} aria-hidden="true" />
			</div>
		</div>
	);

	// The visible label already sits in the control's own label row, so Field
	// contributes only the message here.
	if (!hint && !errorMessage) return control;

	return (
		<Field hint={hint} errorMessage={errorMessage} wiring={wiring}>
			{control}
		</Field>
	);
});
