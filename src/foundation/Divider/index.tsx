import { type CSSProperties, type HTMLAttributes, type ReactNode, forwardRef } from "react";

export type DividerSpacing = "none" | "sm" | "md" | "lg" | "xl";
/**
 * `dashed` draws a dashed hairline; `brand` draws a 2px rule tinted with the brand's
 * accent, whatever that is: amber in the default brand, ink in monochrome.
 *
 * `"amber"` is the old name for `"brand"`. It named one brand's colour, so under any
 * other brand it promised something it did not deliver.
 *
 * @deprecated `"amber"` — use `"brand"`. It still works and renders identically.
 */
export type DividerAccent = "dashed" | "brand" | "amber";

export interface DividerProps extends HTMLAttributes<HTMLDivElement> {
	/** Optional centered label between two hairlines (e.g. "OR"). Horizontal only. */
	label?: ReactNode;
	/** When true, renders vertically and stretches to the parent's height. @default false */
	vertical?: boolean;
	/**
	 * Escape hatch: a raw line colour. Prefer `accent`, which follows the theme and the
	 * brand; a literal colour here is right in one of them and wrong in the rest.
	 */
	color?: string;
	/** Margin preset around the rule. Without it the divider adds no margin of its own. */
	spacing?: DividerSpacing;
	/** Accent style — `dashed` for a softer break, `brand` for a 2px brand-tinted rule. */
	accent?: DividerAccent;
}

/**
 * Hairline rule with an optional centered label.
 *
 * - Horizontal (default): a `1px` rule across the row; with `label`, the text sits
 *   between two rules in monospace caps (the "OR" between OAuth and email forms).
 * - Vertical: a `1px` rule that fills the parent's height.
 *
 * `spacing` and `accent` work in both orientations and with a label. The line's
 * thickness and style live in primitives.css, keyed on `data-orient` and
 * `data-style`; only the colour is passed inline, as `--ds-divider-color`.
 *
 * @example
 * <Divider />
 * <Divider label="OR" spacing="md" />
 * <Divider accent="brand" spacing="lg" />
 */
export const Divider = forwardRef<HTMLDivElement, DividerProps>(function Divider(
	{ label, vertical = false, color, spacing, accent, className, style, ...rest },
	ref,
) {
	const orient = vertical ? "vertical" : "horizontal";
	const isLabeled = !vertical && label != null && label !== false && label !== "";
	const colorVar = color ? ({ "--ds-divider-color": color } as CSSProperties) : undefined;

	return (
		// biome-ignore lint/a11y/useFocusableInteractive: a static separator is not a control; only a draggable splitter takes focus
		<div
			ref={ref}
			// biome-ignore lint/a11y/useSemanticElements: <hr> cannot hold the label, stretch as a flex child, or render vertically
			role="separator"
			aria-orientation={vertical ? "vertical" : undefined}
			className={`ds-atom-divider${className ? ` ${className}` : ""}`}
			data-orient={orient}
			data-spacing={spacing}
			data-style={accent === "amber" ? "brand" : accent}
			data-labeled={isLabeled ? "true" : undefined}
			style={{ ...colorVar, ...style }}
			{...rest}
		>
			{isLabeled ? (
				<>
					<span className="ds-atom-divider-line" />
					<span className="ds-atom-divider-label">{label}</span>
					<span className="ds-atom-divider-line" />
				</>
			) : null}
		</div>
	);
});
