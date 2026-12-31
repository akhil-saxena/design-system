/** Elements that can take keyboard focus. */
export const FOCUSABLE_SELECTOR =
	"a[href]:not([disabled]), button:not([disabled]), textarea:not([disabled]), " +
	"input:not([disabled]):not([type='hidden']), select:not([disabled]), " +
	"[tabindex]:not([tabindex='-1'])";

/** The focusable descendants of `container`, in document order. */
export function focusablesIn(container: HTMLElement): HTMLElement[] {
	return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
		(el) => !el.hasAttribute("inert"),
	);
}
