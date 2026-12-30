import { type RefObject, useEffect } from "react";
import { focusablesIn } from "./focusable";

export interface PortalFocusBridgeOptions {
	/**
	 * Return focus to the anchor when the panel closes with focus inside it.
	 * Turn off for a surface that manages this itself.
	 * @default true
	 */
	restoreFocus?: boolean;
}

/**
 * Join a portaled panel to its anchor in the Tab order.
 *
 * A non-modal panel (popover, hover card, menu) is portaled to the end of `<body>`,
 * so in the DOM it comes after everything else on the page. Tab from the trigger went
 * to the next control on the page instead, and the panel's own buttons could only be
 * reached by tabbing through the rest of the document, if at all.
 *
 * While the panel is open:
 *   Tab on the anchor            moves into the panel's first control
 *   Shift+Tab on that control    moves back to the anchor
 *   Tab on the last control      carries on from the anchor, as if the panel sat beside it
 *
 * Focus is not moved in on open. That would take the caret out of an input that
 * anchors a suggestion list, and interrupt someone who only hovered.
 */
export function usePortalFocusBridge(
	anchorRef: RefObject<HTMLElement | null>,
	panel: HTMLElement | null,
	open: boolean,
	{ restoreFocus = true }: PortalFocusBridgeOptions = {},
): void {
	useEffect(() => {
		const anchor = anchorRef.current;
		if (!open || !panel || !anchor) return;
		let focusWasInPanel = false;

		function onAnchorKeyDown(e: KeyboardEvent) {
			if (e.key !== "Tab" || e.shiftKey || !panel) return;
			const first = focusablesIn(panel)[0];
			if (!first) return;
			e.preventDefault();
			first.focus();
		}

		function onPanelKeyDown(e: KeyboardEvent) {
			if (e.key !== "Tab" || !panel || !anchor) return;
			const controls = focusablesIn(panel);
			if (e.shiftKey && document.activeElement === controls[0]) {
				e.preventDefault();
				anchor.focus();
			} else if (!e.shiftKey && document.activeElement === controls.at(-1)) {
				// Not cancelled: with focus back on the anchor, the browser's own Tab
				// goes on to whatever follows it on the page.
				anchor.focus();
			}
		}

		function onPanelFocusIn() {
			focusWasInPanel = true;
		}
		function onPanelFocusOut(e: FocusEvent) {
			const next = e.relatedTarget as Node | null;
			if (next && !panel?.contains(next)) focusWasInPanel = false;
		}

		anchor.addEventListener("keydown", onAnchorKeyDown);
		panel.addEventListener("keydown", onPanelKeyDown);
		panel.addEventListener("focusin", onPanelFocusIn);
		panel.addEventListener("focusout", onPanelFocusOut);
		return () => {
			anchor.removeEventListener("keydown", onAnchorKeyDown);
			panel.removeEventListener("keydown", onPanelKeyDown);
			panel.removeEventListener("focusin", onPanelFocusIn);
			panel.removeEventListener("focusout", onPanelFocusOut);

			// The panel is going away. If focus was in it, it would fall to <body>.
			const active = document.activeElement;
			const focusIsStranded = !active || active === document.body || panel.contains(active);
			if (restoreFocus && focusWasInPanel && focusIsStranded) anchor.focus();
		};
	}, [anchorRef, panel, open, restoreFocus]);
}
