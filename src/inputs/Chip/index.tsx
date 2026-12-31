import { type CSSProperties, type HTMLAttributes, type ReactNode, forwardRef } from "react";
import { X } from "../../icons";
/**
 * `neutral`, `success`, `error`, `info` and `accent` name what the chip means, in the
 * words Badge, AlertBanner and Toast use.
 *
 * The other five are the original job-matching vocabulary and render identically:
 * `default` is `neutral`, `match` is `success`, `miss` is `error`, `learning` is
 * `info`, `tag` is `accent`.
 *
 * @deprecated `default` | `match` | `miss` | `learning` | `tag` — use the semantic names.
 */
export type ChipTone =
	| "neutral"
	| "success"
	| "error"
	| "info"
	| "accent"
	| "default"
	| "match"
	| "miss"
	| "learning"
	| "tag";

type CanonicalChipTone = "neutral" | "success" | "error" | "info" | "accent";

const LEGACY_TONES: Partial<Record<ChipTone, CanonicalChipTone>> = {
	default: "neutral",
	match: "success",
	miss: "error",
	learning: "info",
	tag: "accent",
};

export interface ChipProps extends HTMLAttributes<HTMLSpanElement> {
	/** What the chip means; the colours follow from it.
	 * @default "neutral"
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

const toneStyles: Record<CanonicalChipTone, CSSProperties> = {
	neutral: { background: "var(--cream-3)", color: "var(--ink)" },
	success: {
		background: "rgba(34,197,94,.12)",
		color: "var(--green-ink)",
		borderColor: "rgba(34,197,94,.25)",
	},
	error: {
		background: "rgba(239,68,68,.10)",
		color: "var(--red-ink)",
		borderColor: "rgba(239,68,68,.25)",
	},
	info: {
		background: "rgba(59,130,246,.12)",
		color: "var(--blue)",
		borderColor: "rgba(59,130,246,.25)",
	},
	// --amber is the brand's accent token (amber by default, ink in monochrome).
	// --amber-vivid, which this used, is a mid grey in monochrome: the wash and edge
	// it made were indistinguishable from a neutral chip.
	accent: {
		background: "color-mix(in srgb, var(--amber) 10%, transparent)",
		color: "var(--amber-ink)",
		borderColor: "color-mix(in srgb, var(--amber) 25%, transparent)",
	},
};

/** "Remove React" names the chip being removed; a row of buttons all called "Remove" does not. */
function removeLabelFor(children: ReactNode): string {
	return typeof children === "string" || typeof children === "number"
		? `Remove ${children}`
		: "Remove";
}

export const Chip = forwardRef<HTMLSpanElement, ChipProps>(function Chip(
	{ tone = "neutral", onRemove, icon, children, className, style, ...rest },
	ref,
) {
	const canonicalTone = LEGACY_TONES[tone] ?? (tone as CanonicalChipTone);
	return (
		<span
			ref={ref}
			className={`ds-atom-chip${className ? ` ${className}` : ""}`}
			data-tone={canonicalTone}
			style={{ ...baseStyle, ...toneStyles[canonicalTone], ...style }}
			{...rest}
		>
			{icon ? <span style={{ display: "inline-flex", alignItems: "center" }}>{icon}</span> : null}
			{children}
			{onRemove ? (
				<button
					type="button"
					className="ds-atom-chip-x"
					aria-label={removeLabelFor(children)}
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
