import {
	type CSSProperties,
	type ReactNode,
	type RefObject,
	useCallback,
	useEffect,
	useLayoutEffect,
	useRef,
	useState,
} from "react";
import { useClickOutside } from "../hooks/useClickOutside";
import { useDismiss } from "../hooks/useDismiss";
import { DSPortal } from "./DSPortal";
import { needsDarkWrapper } from "./darkContext";
import { smartAnchorPos } from "./floatingPos";

export type DSDropdownPlacement = "bottom-start" | "bottom-end" | "top-start" | "top-end";

export interface DSDropdownProps {
	anchorRef: RefObject<HTMLElement | null>;
	open: boolean;
	onOpenChange: (open: boolean) => void;
	activeIndex: number;
	onActiveIndexChange: (idx: number) => void;
	itemCount: number;
	onSelect: (idx: number) => void;
	placement?: DSDropdownPlacement;
	matchAnchorWidth?: boolean;
	maxHeight?: number;
	typeAheadGetText?: (idx: number) => string;
	/**
	 * Keep keyboard focus on the anchor while the pointer is used in the panel.
	 * For a combobox whose anchor is the text field: a press on an option, or on
	 * the panel's scrollbar, would otherwise blur the field, and a field that
	 * closes its panel on blur would close it before the click arrived. A press on
	 * a real control inside the panel (a button, a field) still takes focus.
	 */
	keepAnchorFocus?: boolean;
	children: ReactNode;
	className?: string;
	style?: CSSProperties;
}

/**
 * Internal dropdown infrastructure (D-500). Owns:
 * - DSPortal mount to document.body
 * - Anchor-rect positioning (callback-ref-as-state per Popover.tsx line 73)
 * - Outside-click via useClickOutside(panelRef, onClose, open) - 3-arg form
 * - Keyboard model: ArrowUp/Down/Home/End/Enter/Escape on document while open
 * - Type-ahead buffer (single-char rolling, 500ms reset) when typeAheadGetText provided
 *
 * Does NOT inject ARIA attributes - consumer wires role="listbox"/option per D-501.
 *
 * NOT exported from the barrel. Consumers (Select, MultiSelect, Autocomplete)
 * import directly from this path.
 */
function isTextField(target: EventTarget | null): boolean {
	if (!(target instanceof HTMLElement)) return false;
	if (target instanceof HTMLTextAreaElement || target.isContentEditable) return true;
	return (
		target instanceof HTMLInputElement && !["checkbox", "radio", "button"].includes(target.type)
	);
}

export function DSDropdown({
	anchorRef,
	open,
	onOpenChange,
	activeIndex,
	onActiveIndexChange,
	itemCount,
	onSelect,
	placement = "bottom-start",
	matchAnchorWidth = true,
	maxHeight = 280,
	typeAheadGetText,
	keepAnchorFocus = false,
	children,
	className,
	style,
}: DSDropdownProps) {
	const [panel, setPanel] = useState<HTMLDivElement | null>(null);
	const panelRef = useRef<HTMLDivElement | null>(null);
	const setPanelRef = (node: HTMLDivElement | null) => {
		panelRef.current = node;
		setPanel(node);
	};
	const [pos, setPos] = useState<{ top: number; left: number; width?: number } | null>(null);

	// Position computation - uses smartAnchorPos for auto-flip + viewport clamping.
	// Closes automatically when the anchor scrolls fully out of the viewport.
	const computePos = useCallback(() => {
		const anchor = anchorRef.current;
		if (!anchor || !panel) return;
		const a = anchor.getBoundingClientRect();
		// Anchor fully outside viewport - close.
		if (a.bottom < 0 || a.top > window.innerHeight || a.right < 0 || a.left > window.innerWidth) {
			onOpenChange(false);
			return;
		}
		const p = panel.getBoundingClientRect();
		const side = placement.startsWith("top") ? "top" : "bottom";
		const align = placement.endsWith("end") ? "end" : "start";
		const { top, left } = smartAnchorPos(a, { width: p.width, height: p.height }, side, align, 4);
		setPos({ top, left, width: matchAnchorWidth ? a.width : undefined });
	}, [anchorRef, panel, placement, matchAnchorWidth, onOpenChange]);

	// Compute on open / panel mount.
	useLayoutEffect(() => {
		if (!open) {
			setPos(null);
			return;
		}
		computePos();
	}, [open, computePos]);

	// Recompute on scroll or resize so the dropdown tracks the anchor while open.
	useEffect(() => {
		if (!open) return;
		window.addEventListener("scroll", computePos, true);
		window.addEventListener("resize", computePos);
		return () => {
			window.removeEventListener("scroll", computePos, true);
			window.removeEventListener("resize", computePos);
		};
	}, [open, computePos]);

	// Outside-click - close. A press on the anchor is left to the trigger's own toggle,
	// which would otherwise reopen the dropdown this handler had just closed.
	useClickOutside(
		panelRef,
		(e) => {
			if (anchorRef.current?.contains(e.target as Node)) return;
			onOpenChange(false);
		},
		open,
	);

	// Escape closes the dropdown as the innermost layer, so a Select inside a Modal
	// closes on its own instead of taking the Modal with it.
	useDismiss(open, () => onOpenChange(false));

	// Keep the active option in view. The panel scrolls (maxHeight), and nothing
	// moved it: a long list opened at the top with the selected option out of sight,
	// and the arrow keys walked the highlight off the bottom of the panel.
	//
	// Only for a move the keyboard made, or the open itself. Hovering also changes
	// the active index, and scrolling then would slide the list under the pointer.
	const revealActiveRef = useRef(false);
	useLayoutEffect(() => {
		if (!open) {
			revealActiveRef.current = true;
			return;
		}
		if (!pos || !panel || !revealActiveRef.current) return;
		revealActiveRef.current = false;
		// `activeIndex` is read so the effect runs again when it changes.
		if (activeIndex < 0) return;
		const active = panel.querySelector<HTMLElement>(".is-active");
		// jsdom has no scrollIntoView.
		if (typeof active?.scrollIntoView === "function") active.scrollIntoView({ block: "nearest" });
	}, [open, pos, panel, activeIndex]);

	// Keyboard model - listener installed only while open.
	const typeAheadBufferRef = useRef<string>("");
	const typeAheadTimerRef = useRef<number | null>(null);
	useEffect(() => {
		if (!open) return;
		function onKey(e: KeyboardEvent) {
			revealActiveRef.current = true;
			if (e.key === "ArrowDown") {
				e.preventDefault();
				onActiveIndexChange((activeIndex + 1) % Math.max(itemCount, 1));
				return;
			}
			if (e.key === "ArrowUp") {
				e.preventDefault();
				// With nothing active yet (-1), up means the last item, not the one before it.
				const previous = activeIndex <= 0 ? itemCount - 1 : activeIndex - 1;
				onActiveIndexChange(Math.max(previous, 0));
				return;
			}
			// In a text field Home and End move the caret. They jump through the list only
			// when the keyboard is not in one (a Select's button, for instance).
			const typingInField = isTextField(e.target);
			if (e.key === "Home" && !typingInField) {
				e.preventDefault();
				onActiveIndexChange(0);
				return;
			}
			if (e.key === "End" && !typingInField) {
				e.preventDefault();
				onActiveIndexChange(Math.max(itemCount - 1, 0));
				return;
			}
			if (e.key === "Enter") {
				// Claimed only when there is an item to pick. With none active, Enter
				// belongs to whatever is focused: an "add as new" row, or the form.
				if (activeIndex >= 0 && activeIndex < itemCount) {
					e.preventDefault();
					onSelect(activeIndex);
				}
				return;
			}
			// Type-ahead: single-char rolling buffer with 500ms reset
			if (typeAheadGetText && e.key.length === 1 && /\S/.test(e.key)) {
				typeAheadBufferRef.current += e.key.toLowerCase();
				if (typeAheadTimerRef.current !== null) {
					window.clearTimeout(typeAheadTimerRef.current);
				}
				typeAheadTimerRef.current = window.setTimeout(() => {
					typeAheadBufferRef.current = "";
				}, 500);
				const buf = typeAheadBufferRef.current;
				for (let i = 0; i < itemCount; i++) {
					const text = typeAheadGetText(i).toLowerCase();
					if (text.startsWith(buf)) {
						onActiveIndexChange(i);
						break;
					}
				}
			}
		}
		document.addEventListener("keydown", onKey);
		return () => document.removeEventListener("keydown", onKey);
	}, [open, activeIndex, itemCount, onActiveIndexChange, onSelect, typeAheadGetText]);

	if (!open) return null;

	// Inherit dark context from the anchor so portal-mounted panel follows the
	// same theme as the trigger even when <html> doesn't have .dark (e.g. Docs page).
	const isDarkCtx = needsDarkWrapper(anchorRef.current);

	const dropdownEl = (
		<div
			ref={setPanelRef}
			className={["ds-atom-dropdown", className].filter(Boolean).join(" ")}
			data-placement={placement}
			onMouseDown={
				keepAnchorFocus
					? (e) => {
							if (!(e.target as HTMLElement).closest("button, input, textarea, select, a[href]")) {
								e.preventDefault();
							}
						}
					: undefined
			}
			style={{
				position: "fixed",
				top: pos?.top ?? -9999,
				left: pos?.left ?? -9999,
				width: pos?.width,
				maxHeight,
				overflowY: "auto",
				visibility: pos ? "visible" : "hidden",
				zIndex: 1100,
				...style,
			}}
		>
			{children}
		</div>
	);

	return <DSPortal>{isDarkCtx ? <div className="dark">{dropdownEl}</div> : dropdownEl}</DSPortal>;
}
