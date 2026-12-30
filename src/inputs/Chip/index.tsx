import { type CSSProperties, type HTMLAttributes, type ReactNode, forwardRef } from "react";
import { X } from "../../icons";
export type ChipTone = "default" | "match" | "miss" | "learning" | "tag";

export interface ChipProps extends HTMLAttributes<HTMLSpanElement> {
	/** Color tone applying semantic background and text colors.
	 * @default "default"
	 */
	tone?: ChipTone;
	/** When provided, renders a small X button that calls this handler on click. */
	onRemove?: () => void;
	/** Optional leading icon rendered before the label text (Lucide, size 10–11 recommended). */
	icon?: ReactNode;
}

const baseStyle: CSSProperties = {
	display: "inline-flex",
	alignItems: "center",
	gap: 5,
	fontSize: 11,
	color: "var(--ink)",
	background: "var(--cream-3)",
	borderRadius: 999,
	padding: "4px 10px",
	fontWeight: 500,
	whiteSpace: "nowrap",
};

const toneStyles: Record<ChipTone, CSSProperties> = {
	// No borderColor: the default tone's border lives in primitives.css, so
	// `.ds-atom-chip[data-interactive]` can rebind it to --wire (Rule C-3: an
	// interactive chip is a control and its border is its only boundary). The
	// toned variants below keep theirs inline and still win — a tinted fill
	// already says where the chip is, which is when --rule is the right token.
	default: { background: "var(--cream-3)", color: "var(--ink)" },
	match: {
		background: "rgba(34,197,94,.12)",
		color: "var(--green-ink)",
		borderColor: "rgba(34,197,94,.25)",
	},
	miss: {
		background: "rgba(239,68,68,.10)",
		color: "var(--red-ink)",
		borderColor: "rgba(239,68,68,.25)",
	},
	learning: {
		background: "rgba(59,130,246,.12)",
		color: "var(--blue)",
		borderColor: "rgba(59,130,246,.25)",
	},
	tag: {
		background: "color-mix(in srgb, var(--amber-vivid) 10%, transparent)",
		color: "var(--amber-d)",
		borderColor: "color-mix(in srgb, var(--amber-vivid) 25%, transparent)",
	},
};

export const Chip = forwardRef<HTMLSpanElement, ChipProps>(function Chip(
	{ tone = "default", onRemove, icon, children, className, style, ...rest },
	ref,
) {
	return (
		<span
			ref={ref}
			className={`ds-atom-chip${className ? ` ${className}` : ""}`}
			style={{ ...baseStyle, ...toneStyles[tone], ...style }}
			{...rest}
		>
			{icon ? <span style={{ display: "inline-flex", alignItems: "center" }}>{icon}</span> : null}
			{children}
			{onRemove ? (
				<button
					type="button"
					className="ds-atom-chip-x"
					aria-label="Remove"
					onClick={(e) => {
						e.stopPropagation();
						onRemove();
					}}
					style={{
						border: "none",
						background: "none",
						padding: 0,
						margin: "0 0 0 2px",
						cursor: "pointer",
						color: "inherit",
						display: "inline-flex",
						alignItems: "center",
					}}
				>
					<X size={10} />
				</button>
			) : null}
		</span>
	);
});
