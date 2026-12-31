import {
	type CSSProperties,
	Children,
	type HTMLAttributes,
	type ReactElement,
	type FocusEvent as ReactFocusEvent,
	type MouseEvent as ReactMouseEvent,
	type ReactNode,
	type Ref,
	cloneElement,
	isValidElement,
	useCallback,
	useEffect,
	useId,
	useLayoutEffect,
	useRef,
	useState,
} from "react";
import { DSPortal } from "../../_internals/DSPortal";
import { useComposedRefs } from "../../hooks/useComposedRefs";
import { useDismiss } from "../../hooks/useDismiss";
export type TooltipPlacement = "auto" | "top" | "right" | "bottom" | "left";

export interface TooltipProps {
	/** Content rendered inside the tooltip surface; accepts any ReactNode. */
	content: ReactNode;
	/** Preferred placement relative to the trigger; `"auto"` picks the side with the most viewport room.
	 * @default "auto"
	 */
	placement?: TooltipPlacement;
	/** Milliseconds to wait after mouseenter/focus before showing the tooltip.
	 * @default 150
	 */
	delay?: number;
	/** The single trigger element; Tooltip clones it to attach event handlers and `aria-describedby`. */
	children: ReactElement;
}

const GAP = 6;
/** Time for the pointer to cross the gap from the trigger onto the tooltip. */
const CLOSE_DELAY = 100;

/**
 * Tooltip - overlay micro-primitive (DS-32).
 *
 *   <Tooltip content="Star this application">
 *     <button aria-label="Star">★</button>
 *   </Tooltip>
 *
 * - Wraps EXACTLY ONE child element (React.Children.only - throws on multiple).
 * - Clones the child to attach onMouseEnter / onMouseLeave / onFocus / onBlur +
 *   aria-describedby={tooltipId} (D-311).
 * - Mounts the tooltip surface via DSPortal to document.body.
 * - Position computed from trigger.getBoundingClientRect() per `placement`
 *   (D-312, manual calc - no Floating-UI dep).
 * - Open delay default 150ms (D-311 - handoff 0ms feels twitchy, 700ms feels broken).
 * - Hover and focus both open with the SAME 150ms delay (Path A from the plan
 *   behavior block - keeps timing consistent for assistive-tech and pointer
 *   users; mouseleave + blur close immediately by clearing the timer).
 * - aria-describedby is wired on the trigger when open (assistive-tech surface).
 *
 * v2.0 simplifications (deferred to v2.1):
 * - Consumer ref on trigger is NOT preserved (Tooltip's internal triggerRef
 *   wins). Most leaf-button triggers don't pass refs, so this is acceptable.
 * - No auto-flip on viewport collision - caller is responsible for placing
 *   tooltips with adequate viewport room.
 * - No re-position on scroll/resize while open (most tooltips open + close
 *   within a frame anyway). Re-opens recompute fresh.
 * - No exit animation - surface hard-unmounts on close.
 */
export function Tooltip({ content, placement = "auto", delay = 150, children }: TooltipProps) {
	// React.Children.only runs synchronously and THROWS on misuse - this is
	// the tested error path (single-child enforcement, see Tooltip.test.tsx).
	const childAsElement = Children.only(children);
	if (!isValidElement(childAsElement)) {
		throw new Error("Tooltip child must be a valid React element");
	}
	// Cast for prop-merging - we know it's a host element / forwardRef.
	const child = childAsElement as ReactElement<HTMLAttributes<HTMLElement>>;

	const tooltipId = useId();
	const triggerRef = useRef<HTMLElement | null>(null);
	const timerRef = useRef<number | null>(null);

	const composedTriggerRef = useComposedRefs<HTMLElement>(
		triggerRef,
		(child.props as { ref?: Ref<HTMLElement> }).ref,
	);

	const [isOpen, setIsOpen] = useState(false);
	const [pos, setPos] = useState<{ top: number; left: number }>({ top: 0, left: 0 });
	// Callback ref tracked as state so useLayoutEffect re-runs once DSPortal
	// mounts the surface (DSPortal returns null on first render until its own
	// useEffect flips mounted=true; without this, position calc fires before
	// the surface DOM exists and pos stays at (0,0)).
	const [surfaceEl, setSurfaceEl] = useState<HTMLDivElement | null>(null);

	const clearTimer = useCallback(() => {
		if (timerRef.current !== null) {
			window.clearTimeout(timerRef.current);
			timerRef.current = null;
		}
	}, []);

	const scheduleOpen = useCallback(() => {
		clearTimer();
		timerRef.current = window.setTimeout(() => {
			setIsOpen(true);
			timerRef.current = null;
		}, delay);
	}, [delay, clearTimer]);

	const close = useCallback(() => {
		clearTimer();
		setIsOpen(false);
	}, [clearTimer]);

	const scheduleClose = useCallback(() => {
		clearTimer();
		timerRef.current = window.setTimeout(() => {
			setIsOpen(false);
			timerRef.current = null;
		}, CLOSE_DELAY);
	}, [clearTimer]);

	// Compose event handlers - consumer's existing handlers run FIRST, then ours.
	const handleMouseEnter = (e: ReactMouseEvent<HTMLElement>) => {
		child.props.onMouseEnter?.(e);
		scheduleOpen();
	};
	const handleMouseLeave = (e: ReactMouseEvent<HTMLElement>) => {
		child.props.onMouseLeave?.(e);
		scheduleClose();
	};
	const handleFocus = (e: ReactFocusEvent<HTMLElement>) => {
		child.props.onFocus?.(e);
		scheduleOpen();
	};
	const handleBlur = (e: ReactFocusEvent<HTMLElement>) => {
		child.props.onBlur?.(e);
		close();
	};

	// Position calc - read trigger rect after open + on placement change.
	// useLayoutEffect fires synchronously before paint, so the surface never
	// visibly "jumps" from (0,0) to its computed position.
	// Resolve "auto" placement based on viewport space around the trigger.
	// Picks the side with the most room. Priority order: top → bottom → right → left.
	const [resolvedPlacement, setResolvedPlacement] =
		useState<Exclude<TooltipPlacement, "auto">>("top");

	useLayoutEffect(() => {
		if (!isOpen || !triggerRef.current || !surfaceEl) return;
		const tRect = triggerRef.current.getBoundingClientRect();
		const sRect = surfaceEl.getBoundingClientRect();

		// Resolve placement: if "auto", pick the side with most space that fits the surface.
		let resolved: Exclude<TooltipPlacement, "auto"> = placement === "auto" ? "top" : placement;
		// A named side is a preference. With no room there the edge clamp below pushed
		// the tooltip back over its own trigger, so it moves to the other side.
		if (placement !== "auto" && sRect.height > 0) {
			const room = {
				top: tRect.top - sRect.height - GAP,
				bottom: window.innerHeight - tRect.bottom - sRect.height - GAP,
				left: tRect.left - sRect.width - GAP,
				right: window.innerWidth - tRect.right - sRect.width - GAP,
			};
			const opposite = { top: "bottom", bottom: "top", left: "right", right: "left" } as const;
			if (room[placement] < 0 && room[opposite[placement]] >= 0) resolved = opposite[placement];
		}
		if (placement === "auto") {
			const vw = window.innerWidth;
			const vh = window.innerHeight;
			const spaceTop = tRect.top;
			const spaceBottom = vh - tRect.bottom;
			const spaceRight = vw - tRect.right;
			const spaceLeft = tRect.left;
			const fitsTop = spaceTop >= sRect.height + GAP;
			const fitsBottom = spaceBottom >= sRect.height + GAP;
			const fitsRight = spaceRight >= sRect.width + GAP;
			const fitsLeft = spaceLeft >= sRect.width + GAP;
			// Prefer top → bottom → right → left where the surface fits.
			if (fitsTop) resolved = "top";
			else if (fitsBottom) resolved = "bottom";
			else if (fitsRight) resolved = "right";
			else if (fitsLeft) resolved = "left";
			else {
				// Nothing fits cleanly; choose side with maximum space.
				const max = Math.max(spaceTop, spaceBottom, spaceRight, spaceLeft);
				if (max === spaceBottom) resolved = "bottom";
				else if (max === spaceTop) resolved = "top";
				else if (max === spaceRight) resolved = "right";
				else resolved = "left";
			}
		}
		setResolvedPlacement(resolved);

		let top = 0;
		let left = 0;
		switch (resolved) {
			case "top":
				top = window.scrollY + tRect.top - sRect.height - GAP;
				left = window.scrollX + tRect.left + tRect.width / 2 - sRect.width / 2;
				break;
			case "bottom":
				top = window.scrollY + tRect.bottom + GAP;
				left = window.scrollX + tRect.left + tRect.width / 2 - sRect.width / 2;
				break;
			case "right":
				top = window.scrollY + tRect.top + tRect.height / 2 - sRect.height / 2;
				left = window.scrollX + tRect.right + GAP;
				break;
			case "left":
				top = window.scrollY + tRect.top + tRect.height / 2 - sRect.height / 2;
				left = window.scrollX + tRect.left - sRect.width - GAP;
				break;
		}
		// Clamp to viewport edges so tooltip never exits the screen.
		const MARGIN = 8;
		top = Math.max(
			window.scrollY + MARGIN,
			Math.min(top, window.scrollY + window.innerHeight - sRect.height - MARGIN),
		);
		left = Math.max(
			window.scrollX + MARGIN,
			Math.min(left, window.scrollX + window.innerWidth - sRect.width - MARGIN),
		);
		setPos({ top, left });
	}, [isOpen, placement, surfaceEl]);

	// Render `data-placement` reflects the resolved value (auto → concrete) so
	// CSS arrow / styling hooks always have a usable value.
	const renderedPlacement = resolvedPlacement;

	// Cleanup any pending open-timer on unmount.
	useEffect(() => () => clearTimer(), [clearTimer]);

	// Escape-to-dismiss while open (WCAG 1.4.13 - dismissible hover/focus content).
	// modal: false — a tooltip can legitimately be open on top of a dialog and
	// should still answer its own Escape, so it stays out of the layer stack.
	useDismiss(isOpen, close, { modal: false });

	const surfaceStyle: CSSProperties = {
		position: "absolute",
		top: pos.top,
		left: pos.left,
		// Was a bare 9999, which put the tooltip above the Lightbox takeover.
		// --z-tooltip keeps it above every interactive surface but below the
		// full-screen media layer.
		zIndex: "var(--z-tooltip)",
	};

	// Allow the cursor to move onto the tooltip surface without dismissing it
	// (WCAG 1.4.13 "hoverable"). Entering the surface cancels any pending close
	// timer; leaving it closes the tooltip.
	const handleSurfaceMouseEnter = () => clearTimer();
	const handleSurfaceMouseLeave = () => scheduleClose();

	const trigger = cloneElement(child, {
		ref: composedTriggerRef,
		onMouseEnter: handleMouseEnter,
		onMouseLeave: handleMouseLeave,
		onFocus: handleFocus,
		onBlur: handleBlur,
		// Added to the trigger's own description, not swapped in for it.
		"aria-describedby":
			[child.props["aria-describedby"], isOpen ? tooltipId : null].filter(Boolean).join(" ") ||
			undefined,
	} as Partial<HTMLAttributes<HTMLElement>> & { ref: (node: HTMLElement | null) => void });

	return (
		<>
			{trigger}
			{isOpen ? (
				<DSPortal>
					<div
						ref={setSurfaceEl}
						id={tooltipId}
						role="tooltip"
						className="ds-atom-tooltip"
						data-placement={renderedPlacement}
						data-state="open"
						style={surfaceStyle}
						onMouseEnter={handleSurfaceMouseEnter}
						onMouseLeave={handleSurfaceMouseLeave}
					>
						{content}
					</div>
				</DSPortal>
			) : null}
		</>
	);
}
