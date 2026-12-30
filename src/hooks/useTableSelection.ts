import { useCallback, useMemo, useState } from "react";

export type SelectionMode = "single" | "multi";

/**
 * Selection state for Table.SelectAllCell + Table.SelectCell (DS-61, D-17-09).
 * Modes: "single" (at most 1 selected) | "multi" (default).
 * Controlled via selectedIds + onSelectionChange; uncontrolled via defaultSelected.
 *
 * @example
 *   const { selectedIds, isAllSelected, isIndeterminate, toggle, toggleAll, clear } =
 *     useTableSelection(rowIds, { mode: "multi", defaultSelected: [] });
 */
export function useTableSelection<Id extends string | number>(
	ids: Id[],
	options?: {
		mode?: SelectionMode;
		defaultSelected?: Id[];
		/** Controlled selected ids - takes priority over internal state. */
		selectedIds?: Id[];
		onSelectionChange?: (ids: Id[]) => void;
	},
): {
	selectedIds: Id[];
	isAllSelected: boolean;
	isIndeterminate: boolean;
	isSelected: (id: Id) => boolean;
	toggle: (id: Id) => void;
	toggleAll: () => void;
	clear: () => void;
} {
	const mode = options?.mode ?? "multi";
	const isControlled = options?.selectedIds !== undefined;
	const [uncontrolled, setUncontrolled] = useState<Id[]>(options?.defaultSelected ?? []);
	const selectedIds = isControlled ? (options!.selectedIds as Id[]) : uncontrolled;

	const setSelected = useCallback(
		(next: Id[]) => {
			if (!isControlled) setUncontrolled(next);
			options?.onSelectionChange?.(next);
		},
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[isControlled, options?.onSelectionChange],
	);

	const isSelected = useCallback((id: Id) => selectedIds.includes(id), [selectedIds]);

	const toggle = useCallback(
		(id: Id) => {
			if (mode === "single") {
				setSelected(selectedIds.includes(id) ? [] : [id]);
			} else {
				setSelected(
					selectedIds.includes(id) ? selectedIds.filter((x) => x !== id) : [...selectedIds, id],
				);
			}
		},
		[mode, selectedIds, setSelected],
	);

	// "All" means every id currently in `ids`, checked by membership. Comparing lengths
	// went wrong as soon as the rows changed: with two rows selected on page 1, a
	// two-row page 2 showed select-all as checked while none of its rows were, and
	// pressing it cleared the selection instead of selecting the page.
	const isAllSelected = useMemo(
		() => ids.length > 0 && ids.every((id) => selectedIds.includes(id)),
		[ids, selectedIds],
	);

	const isIndeterminate = useMemo(
		() => !isAllSelected && ids.some((id) => selectedIds.includes(id)),
		[ids, selectedIds, isAllSelected],
	);

	// Select or clear the rows in `ids`, leaving any selection outside them (another
	// page, a filtered-out row) as it was.
	const toggleAll = useCallback(() => {
		if (mode === "single") return; // no-op in single mode
		if (isAllSelected) {
			setSelected(selectedIds.filter((id) => !ids.includes(id)));
		} else {
			setSelected([...selectedIds, ...ids.filter((id) => !selectedIds.includes(id))]);
		}
	}, [mode, isAllSelected, selectedIds, ids, setSelected]);

	const clear = useCallback(() => setSelected([]), [setSelected]);

	return { selectedIds, isAllSelected, isIndeterminate, isSelected, toggle, toggleAll, clear };
}
