// DS-54 - DateRangePicker primitive (Phase 16 Wave 2 / plan 16-06).
// v0.5.1 patch - single-calendar redesign per user feedback.
// Composes ONE DatePicker instance; click flow stays identical:
// 1st = start (clear end); 2nd = end (auto-swap if before start);
// 3rd = reset to new start. Hover preview between selected start and
// current hover via inRange prop on the inner DatePicker (between-state
// cells get .is-in-range class). Overrides the original D-512 two-cal
// layout - see .planning/phases/16-wave-5-compound-inputs/v0.5.1-feedback.md.
// Source: design-handoff/design-system/ds-pickers.jsx (single-cal range).
// v0.5.2 - both range endpoints (start + end) now render with the amber
// selected marker via DatePicker.isCellSelected; previously only `end`
// was marked, leaving start visually identical to in-range cells. Also
// makes 1-day range (start === end) visually obvious as a single amber cell.
// v0.5.3 - light-amber range bg now wraps under start/end pills via
// isRangeStart/isRangeEnd modifier props (resolves notch artifact at endpoints).
import {
	type CSSProperties,
	type ReactNode,
	type SyntheticEvent,
	forwardRef,
	useState,
} from "react";
import { isSameDay, isWithinRange } from "../../_internals/dateUtils";
import { DatePicker } from "../DatePicker";
export interface DateRange {
	start: Date | null;
	end: Date | null;
}

export interface DateRangePickerProps {
	/** Controlled range with `start` and `end` dates (either may be null while picking). */
	value: DateRange;
	/** Called on every click with the updated `{ start, end }` range object. */
	onChange: (r: DateRange) => void;
	/** When true, all dates before today are disabled.
	 * @default false
	 */
	disablePast?: boolean;
	/** When true, all dates after today are disabled.
	 * @default false
	 */
	disableFuture?: boolean;
	/** Predicate that returns true for dates that cannot be picked. */
	disabled?: (d: Date) => boolean;
	/** Visible label above the calendar. */
	label?: ReactNode;
	/** Helper text under the calendar. */
	hint?: ReactNode;
	/** Marks the picker invalid. Implied by `errorMessage`. */
	error?: boolean;
	/** Validation message under the calendar; it is announced when it appears. */
	errorMessage?: ReactNode;
	/** Additional className applied to the root wrapper element. */
	className?: string;
	/** Inline styles applied to the root wrapper element. */
	style?: CSSProperties;
}

/**
 * Date-range picker (DS-54). Single calendar with click-twice flow:
 * 1st click = start (end cleared); 2nd click = end (auto-swap if before
 * start); 3rd click = reset to new start. Hover preview between selected
 * start and current hover styled via DatePicker's inRange predicate prop.
 * NO time picker for v2.0 (deferred to v2.1).
 *
 * Single-calendar redesign (v0.5.1) overrides the original D-512 two-cal
 * layout - matches handoff `ds-pickers.jsx` and user preference.
 */
export const DateRangePicker = forwardRef<HTMLDivElement, DateRangePickerProps>(
	function DateRangePicker(
		{
			value,
			onChange,
			disablePast = false,
			disableFuture = false,
			disabled,
			label,
			hint,
			error,
			errorMessage,
			className,
			style,
		},
		ref,
	) {
		const [hoverDate, setHoverDate] = useState<Date | null>(null);

		// The day under the pointer, or the day holding keyboard focus, while the
		// range is half picked. The preview below depends on it, and nothing ever set
		// it: `hoverDate` was only ever cleared, so the preview never appeared.
		function previewFrom(e: SyntheticEvent) {
			if (!value.start || value.end) return;
			const cell = (e.target as HTMLElement).closest<HTMLElement>("[data-date]");
			const iso = cell?.dataset.date;
			if (!iso) return;
			const [y, m, d] = iso.split("-").map(Number);
			if (!y || !m || !d) return;
			setHoverDate((prev) =>
				prev && prev.getFullYear() === y && prev.getMonth() === m - 1 && prev.getDate() === d
					? prev
					: new Date(y, m - 1, d),
			);
		}

		function handleSelect(d: Date) {
			const { start, end } = value;
			// 3rd click - full range exists → reset to new start.
			if (start && end) {
				onChange({ start: d, end: null });
				setHoverDate(null);
				return;
			}
			// 1st click - no start → set start.
			if (!start) {
				onChange({ start: d, end: null });
				return;
			}
			// 2nd click - start exists, no end → set end (auto-swap if before start).
			if (d.getTime() < start.getTime()) {
				onChange({ start: d, end: start });
			} else {
				onChange({ start, end: d });
			}
			setHoverDate(null);
		}

		function inRange(d: Date): boolean {
			const { start, end } = value;
			if (start && end) {
				return isWithinRange(d, start, end) && !isSameDay(d, start) && !isSameDay(d, end);
			}
			// Hover preview while picking end.
			if (start && !end && hoverDate) {
				const lo = start.getTime() < hoverDate.getTime() ? start : hoverDate;
				const hi = start.getTime() < hoverDate.getTime() ? hoverDate : start;
				return isWithinRange(d, lo, hi) && !isSameDay(d, lo) && !isSameDay(d, hi);
			}
			return false;
		}

		// Drive controlled value to whichever endpoint is "active" - when end is
		// set, show end; otherwise show start (or null). The single calendar
		// renders all interaction.
		const activeValue = value.end ?? value.start;

		return (
			<div
				ref={ref}
				className={`ds-atom-daterangepicker${className ? ` ${className}` : ""}`}
				style={style}
				onMouseOver={previewFrom}
				onFocus={previewFrom}
				onMouseLeave={() => setHoverDate(null)}
			>
				<DatePicker
					value={activeValue}
					onChange={handleSelect}
					disablePast={disablePast}
					disableFuture={disableFuture}
					disabled={disabled}
					label={label}
					hint={hint}
					error={error}
					errorMessage={errorMessage}
					inRange={inRange}
					isCellSelected={(d) => {
						const { start, end } = value;
						if (start && isSameDay(d, start)) return true;
						if (end && isSameDay(d, end)) return true;
						return false;
					}}
					isRangeStart={(d) => {
						const { start, end } = value;
						if (!start || !end) return false;
						if (isSameDay(start, end)) return false; // 1-day range - no edge polish needed
						return isSameDay(d, start);
					}}
					isRangeEnd={(d) => {
						const { start, end } = value;
						if (!start || !end) return false;
						if (isSameDay(start, end)) return false;
						return isSameDay(d, end);
					}}
				/>
			</div>
		);
	},
);

DateRangePicker.displayName = "DateRangePicker";
