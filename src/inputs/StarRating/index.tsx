import {
	type CSSProperties,
	type KeyboardEvent as ReactKeyboardEvent,
	type ReactNode,
	type Ref,
	useState,
} from "react";
import { Star } from "../../icons";
import { Field, useField } from "../Field";
export type StarRatingSize = "default" | "compact";

/**
 * Deliberate deviation from D-240: D-240 specified `variant?: 'interactive' | 'compact'` which
 * conflated icon size with interaction mode. We split into orthogonal `size` (icon dimensions)
 * and `readOnly` (interaction mode) props because (a) consumers may want a compact yet still-
 * interactive rating in dense list views, and (b) read-only at default size is the common
 * "display existing rating" case. Documented as the public StarRating API of v2.0.
 */
export interface StarRatingProps {
	/** Controlled rating value (1–5). */
	value: number;
	/** Called when the user clicks a star with the new rating; omit for read-only display. */
	onChange?: (value: number) => void;
	/** Icon size token; `"compact"` uses 14px stars for dense list contexts.
	 * @default "default"
	 */
	size?: StarRatingSize;
	/** Accessible name: what is being rated ("Hotel", "Your review"). */
	label?: string;
	/**
	 * Shows a rating without letting it be changed. The stars become one image
	 * announced as "<label>: 4 out of 5 stars", not five disabled radio buttons.
	 * @default false
	 */
	readOnly?: boolean;
	/** When true, disables all interaction and dims the stars.
	 * @default false
	 */
	disabled?: boolean;
	/** Additional className applied to the root element. */
	className?: string;
	/** Inline styles applied to the root element. */
	style?: CSSProperties;
	/** Ref to the StarRating root element. */
	ref?: Ref<HTMLDivElement>;
	/** Helper text under the control, wired to `aria-describedby`. */
	hint?: ReactNode;
	/** Applies the error state. Implied by `errorMessage`. */
	error?: boolean;
	/** Validation message under the control; sets `aria-invalid` and is announced. */
	errorMessage?: ReactNode;
}

const STAR_SIZES: Record<StarRatingSize, number> = {
	default: 24,
	compact: 14,
};

export function StarRating({
	value,
	onChange,
	size = "default",
	label,
	readOnly,
	disabled,
	className,
	style,
	ref,
	hint,
	error,
	errorMessage,
}: StarRatingProps) {
	const [hover, setHover] = useState<number | null>(null);
	const interactive = !readOnly && !disabled;
	const effective = interactive && hover != null ? hover : value;
	const iconSize = STAR_SIZES[size];

	// Roving tabindex: exactly one star is a tab stop. The selected star owns it;
	// when nothing is selected (value outside 1–5) the first star does.
	// Rounded, so a fractional rating (3.5) still leaves one star in the tab order.
	const rovingStar = Math.min(5, Math.max(1, Math.round(value) || 1));

	/**
	 * Radiogroup keyboard pattern (WCAG / WAI-ARIA). Left/Down decrease, Right/Up
	 * increase (and select on move), Home/End jump to min/max, Space/Enter select the
	 * focused star. No-ops when not interactive.
	 */
	function handleKeyDown(e: ReactKeyboardEvent<HTMLButtonElement>, n: number) {
		if (!interactive) return;
		let next: number | null = null;
		switch (e.key) {
			case "ArrowRight":
			case "ArrowUp":
				next = Math.min(5, value < 1 ? 1 : value + 1);
				break;
			case "ArrowLeft":
			case "ArrowDown":
				next = Math.max(1, value < 1 ? 1 : value - 1);
				break;
			case "Home":
				next = 1;
				break;
			case "End":
				next = 5;
				break;
			case " ":
			case "Enter":
				next = n;
				break;
			default:
				return; // let other keys (e.g. Tab) behave normally
		}
		e.preventDefault();
		if (next !== value) onChange?.(next);
		// Focus follows the selection, as in a radio group. Left on the old star, a
		// following Space re-selected it and undid the arrow key.
		const stars = e.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>("button");
		stars?.[next - 1]?.focus();
	}

	const wiring = useField({ error, errorMessage, hint });

	const star = (n: number) => {
		const isFilled = n <= effective;
		return (
			<Star
				size={iconSize}
				fill={isFilled ? "var(--amber-vivid)" : "transparent"}
				// --fill-disabled for the empty outline, not --ink-5: on a dark surface
				// --ink-5 is a hairline grey (1.5:1) and the empty stars all but vanished.
				stroke={isFilled ? "var(--amber-vivid)" : "var(--fill-disabled)"}
				strokeWidth={2}
			/>
		);
	};

	// Read-only is a picture of a rating, so it is exposed as one: a single image
	// with the value in its name. As five disabled radios a screen reader stepped
	// through "1 star, dimmed … 5 stars, dimmed" for every row of a list.
	const control = readOnly ? (
		<div
			ref={ref}
			role="img"
			aria-label={`${label ? `${label}: ` : ""}${value} out of 5 stars`}
			className={`ds-atom-star${className ? ` ${className}` : ""}`}
			style={style}
			data-size={size}
			data-readonly="true"
			data-disabled={disabled ? "true" : undefined}
		>
			{[1, 2, 3, 4, 5].map((n) => (
				<span key={n} className="ds-atom-star-btn" aria-hidden="true">
					{star(n)}
				</span>
			))}
		</div>
	) : (
		<div
			ref={ref}
			role="radiogroup"
			aria-label={label}
			aria-invalid={wiring.invalid || undefined}
			aria-describedby={wiring.describedBy}
			className={`ds-atom-star${className ? ` ${className}` : ""}`}
			style={style}
			data-size={size}
			data-disabled={disabled ? "true" : undefined}
			data-error={wiring.invalid ? "true" : undefined}
			onMouseLeave={() => {
				if (interactive) setHover(null);
			}}
		>
			{[1, 2, 3, 4, 5].map((n) => {
				return (
					<button
						key={n}
						type="button"
						// biome-ignore lint/a11y/useSemanticElements: D-240 - buttons-in-radiogroup needed for click-to-select-N + hover-preview-1..N semantics; native <input type="radio"> can't render Lucide icons or support the hover preview cleanly
						role="radio"
						aria-checked={n === value}
						aria-label={`${n} star${n === 1 ? "" : "s"}`}
						disabled={!interactive}
						tabIndex={n === rovingStar ? 0 : -1}
						onClick={() => {
							if (interactive) onChange?.(n);
						}}
						onKeyDown={(e) => handleKeyDown(e, n)}
						onMouseEnter={() => {
							if (interactive) setHover(n);
						}}
						className="ds-atom-star-btn"
					>
						{star(n)}
					</button>
				);
			})}
		</div>
	);

	// A rating is a group, not a single labelable control, so Field uses
	// fieldset/legend. The visible name already lives in `label`.
	if (!hint && !errorMessage) return control;

	return (
		<Field hint={hint} errorMessage={errorMessage} wiring={wiring} group>
			{control}
		</Field>
	);
}
