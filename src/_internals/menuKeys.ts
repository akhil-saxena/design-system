import type { KeyboardEvent } from "react";
import { focusablesIn } from "./focusable";

/**
 * Arrow, Home and End movement between the controls inside a menu or toolbar.
 * Attach to the container's `onKeyDown`.
 */
export function moveFocusWithArrows(
	e: KeyboardEvent<HTMLElement>,
	axis: "vertical" | "horizontal" = "vertical",
): void {
	const [back, forward] =
		axis === "vertical" ? ["ArrowUp", "ArrowDown"] : ["ArrowLeft", "ArrowRight"];
	if (![back, forward, "Home", "End"].includes(e.key)) return;
	const controls = focusablesIn(e.currentTarget);
	if (controls.length === 0) return;
	e.preventDefault();
	const current = controls.indexOf(document.activeElement as HTMLElement);
	let next = 0;
	if (e.key === "End") next = controls.length - 1;
	else if (e.key === forward) next = (current + 1) % controls.length;
	else if (e.key === back) next = current <= 0 ? controls.length - 1 : current - 1;
	controls[next]?.focus();
}
