import {
	type CSSProperties,
	type InputHTMLAttributes,
	type ReactNode,
	forwardRef,
	useEffect,
	useRef,
} from "react";
import { useComposedRefs } from "../../hooks/useComposedRefs";
import { Check } from "../../icons";
import { Field, useField } from "../Field";
export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
	/** Visible text label rendered beside the checkbox. */
	label?: string;
	/** When true, sets the native DOM `indeterminate` property (the "some selected" tri-state).
	 * Cannot be expressed as a JSX attribute - set imperatively via a DOM property. */
	indeterminate?: boolean;
	/** Helper text under the control, wired to `aria-describedby`. */
	hint?: ReactNode;
	/** Applies the error-state styling. Implied by `errorMessage`. */
	error?: boolean;
	/**
	 * Validation message rendered under the control — "you must accept the terms"
	 * is the canonical case. Wired to `aria-describedby`, carries `role="alert"`,
	 * and sets `aria-invalid` on the input.
	 */
	errorMessage?: ReactNode;
}

// Top-aligned, with the text on the control's own 18px line: a one-line label sits
// centred on the control exactly as before, and a label that wraps keeps the
// control on its first line instead of floating beside the middle of the paragraph.
const labelStyle: CSSProperties = {
	display: "inline-flex",
	alignItems: "flex-start",
	lineHeight: "18px",
	gap: 8,
	cursor: "pointer",
	fontFamily: "var(--font)",
	fontSize: 13,
	color: "var(--ink)",
	userSelect: "none",
};

// The native control stays focusable and hit-testable; only its painting is
// suppressed, so the styled box beside it is a pure visual proxy. Uses the
// shared `.ds-visually-hidden` rule (primitives.css) rather than re-inlining
// the legacy `clip: rect(0,0,0,0)` recipe this file used to carry — that
// property is deprecated, and Checkbox/Radio/Toggle each kept their own copy.
const VISUALLY_HIDDEN = "ds-visually-hidden";

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
	{ label, className, disabled, style, indeterminate, hint, error, errorMessage, ...rest },
	ref,
) {
	const innerRef = useRef<HTMLInputElement>(null);
	const composedRef = useComposedRefs(innerRef, ref);

	// `indeterminate` is a DOM property (not an HTML attribute), so it cannot be
	// set via JSX. We imperatively set it via a ref-based useEffect whenever the
	// prop changes.
	useEffect(() => {
		if (innerRef.current) {
			innerRef.current.indeterminate = !!indeterminate;
		}
	}, [indeterminate]);

	const wiring = useField({
		error,
		errorMessage,
		hint,
		id: rest.id,
		describedBy: rest["aria-describedby"],
	});

	const control = (
		<label
			className={["ds-atom-checkbox-label", disabled ? "is-disabled" : "", className ?? ""]
				.filter(Boolean)
				.join(" ")}
			style={{
				...labelStyle,
				...(disabled ? { cursor: "not-allowed", opacity: 0.4 } : {}),
			}}
		>
			<input
				ref={composedRef}
				type="checkbox"
				className={`ds-atom-checkbox-input ${VISUALLY_HIDDEN}`}
				disabled={disabled}
				// `rest` first, so a caller's aria-describedby is merged with the hint and
				// error ids (through useField above) instead of replacing them.
				{...rest}
				id={wiring.controlId}
				aria-invalid={wiring.invalid || undefined}
				aria-describedby={wiring.describedBy}
				data-error={wiring.invalid ? "true" : undefined}
			/>
			{/* The box is drawn by primitives.css. It used to carry its border and
			    background inline, which outranked the sheet's :checked fill: in light
			    mode a checked box stayed an empty outline. */}
			<span className="ds-atom-checkbox-box" aria-hidden="true">
				<Check
					size={12}
					strokeWidth={3}
					// --ink-inverse, not the #1c1917 literal this used to pin. The box
					// behind it fills with var(--amber), which inverts with the mode under
					// a monochrome brand — a pinned near-black tick measured 1.08 on the
					// light-mode fill. The token resolves to exactly #1c1917 in the default
					// brand, so that brand is byte-identical.
					color="var(--ink-inverse)"
					style={{ display: "none" }}
					className="ds-atom-checkbox-check"
				/>
			</span>
			{label ? <span style={style}>{label}</span> : null}
		</label>
	);

	// The visible label stays inside the control's own <label>, so Field supplies
	// only the message row here — a second <label htmlFor> would nest labels.
	if (!hint && !errorMessage) return control;

	return (
		<Field hint={hint} errorMessage={errorMessage} wiring={wiring}>
			{control}
		</Field>
	);
});
