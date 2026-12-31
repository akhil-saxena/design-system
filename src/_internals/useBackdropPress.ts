import { type MouseEvent, useRef } from "react";

/**
 * Handlers for a backdrop that closes on click.
 *
 * A click fires on the nearest common ancestor of the press and the release, so
 * selecting text in a dialog and letting go outside it counts as a click on the
 * backdrop, and the dialog closed with whatever had been typed. Only a press that
 * also started on the backdrop closes.
 */
export function useBackdropPress(onPress: () => void) {
	const startedInside = useRef(false);
	return {
		onMouseDown: (e: MouseEvent<HTMLElement>) => {
			startedInside.current = e.target !== e.currentTarget;
		},
		onClick: (e: MouseEvent<HTMLElement>) => {
			const inside = startedInside.current;
			startedInside.current = false;
			if (e.target === e.currentTarget && !inside) onPress();
		},
	};
}
