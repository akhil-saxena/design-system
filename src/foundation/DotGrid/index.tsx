import { type CSSProperties, type HTMLAttributes, forwardRef } from "react";

export interface DotGridProps extends HTMLAttributes<HTMLDivElement> {
	/**
	 * Dot colour (any CSS colour). Defaults to the text colour of the surface it sits
	 * on, so the dots always contrast with it.
	 * @default "currentColor"
	 */
	color?: string;
	/** Dot opacity, 0 to 1. @default 0.055 */
	opacity?: number;
	/** Tile size in px — the distance between dots. @default 18 */
	tile?: number;
	/** Dot radius in px. Kept below half the tile so dots never merge. @default 1.4 */
	dotRadius?: number;
}

/**
 * Radial-gradient dot-pattern overlay. It fills its nearest `position: relative`
 * ancestor, as decoration on hero panels, marketing surfaces or empty states.
 *
 * Pointer-events disabled so it never blocks content underneath.
 *
 * @example
 * <div style={{ position: "relative" }}>
 *   <DotGrid />
 *   <p>Hero content over dots…</p>
 * </div>
 */
export const DotGrid = forwardRef<HTMLDivElement, DotGridProps>(function DotGrid(
	{
		// Not a surface token: `--cream` is light in the light theme and near-black in the
		// dark one, so on a dark hero panel the dots vanished in dark mode. The text
		// colour of the panel is, by construction, the one that shows against it.
		color = "currentColor",
		opacity = 0.055,
		tile = 18,
		dotRadius = 1.4,
		style,
		className,
		...rest
	},
	ref,
) {
	// Geometry (position/inset/pointer-events) lives in primitives.css under
	// `.ds-atom-dotgrid` so consumers can override via cascade. Inline style
	// keeps only the prop-derived bits (the radial-gradient image + opacity).
	// Out-of-range numbers are clamped: a zero or negative tile is an invalid
	// background-size and drops the whole pattern.
	const size = Math.max(2, tile);
	const radius = Math.min(Math.max(0, dotRadius), size / 2 - 0.2);
	const composed: CSSProperties = {
		opacity: Math.min(1, Math.max(0, opacity)),
		backgroundImage: `radial-gradient(circle, ${color} ${radius}px, transparent ${radius + 0.2}px)`,
		backgroundSize: `${size}px ${size}px`,
		...style,
	};
	return (
		<div
			ref={ref}
			aria-hidden="true"
			className={`ds-atom-dotgrid${className ? ` ${className}` : ""}`}
			style={composed}
			{...rest}
		/>
	);
});
