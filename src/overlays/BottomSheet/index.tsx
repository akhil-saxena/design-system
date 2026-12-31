import {
	type CSSProperties,
	type ReactNode,
	type PointerEvent as ReactPointerEvent,
	type Ref,
	useEffect,
	useId,
	useRef,
	useState,
} from "react";
import { DSPortal } from "../../_internals/DSPortal";
import { isDarkContext } from "../../_internals/darkContext";
import { useBackdropPress } from "../../_internals/useBackdropPress";
import { useComposedRefs } from "../../hooks/useComposedRefs";
import { useDismiss } from "../../hooks/useDismiss";
import { useFocusTrap } from "../../hooks/useFocusTrap";
import { useScrollLock } from "../../hooks/useScrollLock";
export type BottomSheetHeight = "half" | "full";

export interface BottomSheetProps {
	open: boolean;
	onClose: () => void;
	title?: ReactNode;
	/** Name for screen readers when there is no visible `title`. */
	ariaLabel?: string;
	/**
	 * Short description rendered under the title and auto-wired to
	 * `aria-describedby`.
	 *
	 * Modal and Sheet have always had this; BottomSheet did not, so the three
	 * dialog surfaces disagreed — and its Storybook argTypes documented a
	 * `description` prop that did not exist.
	 */
	description?: ReactNode;
	footer?: ReactNode;
	children: ReactNode;
	height?: BottomSheetHeight;
	closeOnBackdropClick?: boolean;
	/**
	 * Force dark-mode rendering of the sheet panel independent of the page theme.
	 * Useful when the trigger lives inside a `.dark` scoped container (e.g. Storybook Docs dark story).
	 * Defaults to detecting `html.dark` (Canvas dark mode toggle).
	 */
	dark?: boolean;
	/**
	 * Track the mobile soft keyboard via `window.visualViewport` and lift the
	 * footer above it (padding-bottom = visible-viewport delta). Defaults to
	 * true. Set false to opt out; it is a no-op anyway on platforms without a
	 * `visualViewport` (e.g. desktop) or when there is no footer.
	 */
	trackKeyboard?: boolean;
	className?: string;
	style?: CSSProperties;
	/**
	 * Ref to the BottomSheet panel element. The panel is portaled and only exists
	 * while the overlay is open, so this is `null` when it is closed.
	 */
	ref?: Ref<HTMLDivElement>;
}

/**
 * Bottom-anchored drawer primitive (Wave 3, DS-36).
 *
 * Mobile-style sheet that slides up from the bottom edge. Mirrors Sheet
 * (DS-35) architecture - DSPortal-mounted backdrop + panel, useFocusTrap
 * for Tab cycling + focus restore, document Escape keydown - but its
 * geometry is bottom-anchored with top-rounded corners and a purely-visual
 * drag-handle indicator at the top.
 *
 * Per D-340 (with v0.5.1 swipe-to-close upgrade):
 * - Two height variants: 'half' (default, max-height 60vh) and 'full'
 *   (height 100vh, no top corners) - switched via [data-height] +
 *   sibling-CSS selectors (Phase 12 D-130 pattern).
 * - Drag handle (.ds-atom-bottomsheet-handle, 32x4 ink-5 pill) supports
 *   swipe-to-close via Pointer Events (v0.5.1 patch - resolves D-340 v2.1
 *   deferral). pointerdown captures the pointer; pointermove translates
 *   the panel by positive Y delta only (drag-down); pointerup closes if
 *   delta > 120px OR > 40% of panel height, else snaps back via CSS
 *   transition. data-dragging="true" disables the transition during drag
 *   so the panel follows the finger directly.
 * - role="dialog" + aria-modal="true"; aria-labelledby auto-wired via
 *   useId() when a title is provided.
 * - closeOnBackdropClick defaults to true; pass false for destructive
 *   confirm flows that require explicit Cancel.
 *
 * DSPortal (D-310) gates its children on a mount-tick for SSR safety, so
 * panelRef is null on the initial render. Tracking a local mount flag and
 * feeding it into useFocusTrap's `active` arg ensures the trap re-runs
 * once the portal commits the panel into the DOM.
 */
export function BottomSheet({
	open,
	onClose,
	title,
	ariaLabel,
	description,
	footer,
	children,
	height = "half",
	closeOnBackdropClick = true,
	dark,
	trackKeyboard = true,
	className,
	style,
	ref,
}: BottomSheetProps) {
	// Callback-ref pattern: panel state flips from null to the DOM node when
	// the portal commits. Passing the node (not a RefObject) into useFocusTrap
	// guarantees the trap engages exactly when the panel attaches.
	const [panelNode, setPanelNode] = useState<HTMLDivElement | null>(null);
	// The panel already carries an internal callback ref (focus trap and
	// positioning need the live node); composing lets a consumer's ref observe
	// the same element without displacing it.
	const composedPanelRef = useComposedRefs<HTMLDivElement>(setPanelNode, ref);
	const generatedTitleId = useId();
	const titleId = title ? generatedTitleId : undefined;
	const generatedDescId = useId();
	const descId = description ? generatedDescId : undefined;
	// Hoisted constant so biome's lint/a11y/useSemanticElements rule (which
	// fires only on static "dialog" literals) doesn't insist we swap to a
	// native <dialog> - that element doesn't honor non-modal backdrop click
	// + DSPortal mounting.
	const dialogRole = "dialog" as const;

	useFocusTrap(panelNode, open);
	// Background must not scroll behind a modal surface.
	useScrollLock(open);

	// Swipe-to-close gesture (v0.5.1 patch). Tracks pointerdown Y and current
	// translateY delta; on pointerup, closes if delta exceeds threshold else
	// snaps back. Pointer Events handle touch + mouse uniformly.
	const dragStateRef = useRef<{ startY: number; pointerId: number; panelH: number } | null>(null);
	const [dragOffset, setDragOffset] = useState(0);
	const [dragging, setDragging] = useState(false);

	// Soft-keyboard tracking. The on-screen keyboard shrinks the visual
	// viewport without shrinking layout (window.innerHeight), so a sheet pinned
	// to the bottom would have its footer occluded behind the keyboard.
	// visualViewport.height is the true visible height; the delta is how much
	// the keyboard covers. We lift the footer by that delta.
	const [kbOffset, setKbOffset] = useState(0);

	function handleHandlePointerDown(e: ReactPointerEvent<HTMLDivElement>) {
		if (!panelNode) return;
		dragStateRef.current = {
			startY: e.clientY,
			pointerId: e.pointerId,
			panelH: panelNode.getBoundingClientRect().height,
		};
		setDragging(true);
		try {
			(e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
		} catch {
			// jsdom test envs and some older browsers may throw; safe to ignore.
		}
	}

	function handleHandlePointerMove(e: ReactPointerEvent<HTMLDivElement>) {
		const s = dragStateRef.current;
		if (!s || s.pointerId !== e.pointerId) return;
		const delta = Math.max(0, e.clientY - s.startY);
		setDragOffset(delta);
	}

	function handleHandlePointerUp(e: ReactPointerEvent<HTMLDivElement>) {
		const s = dragStateRef.current;
		if (!s || s.pointerId !== e.pointerId) return;
		const delta = Math.max(0, e.clientY - s.startY);
		const threshold = Math.min(120, s.panelH * 0.4);
		try {
			(e.currentTarget as HTMLDivElement).releasePointerCapture(e.pointerId);
		} catch {
			// pointer may already be released; ignore
		}
		dragStateRef.current = null;
		setDragging(false);
		if (delta > threshold) {
			setDragOffset(0);
			onClose();
		} else {
			setDragOffset(0);
		}
	}

	// The system took the gesture over (a call, a browser swipe). That is not a
	// decision to close, so the sheet goes back.
	function handleHandlePointerCancel() {
		dragStateRef.current = null;
		setDragging(false);
		setDragOffset(0);
	}

	// Escape closes (useFocusTrap from Wave 0 only handles Tab).
	// Escape closes only the *topmost* layer — see useDismiss. Each overlay
	// previously installed its own document listener, so one press closed every
	// open layer at once.
	useDismiss(open, onClose);

	// Keep the footer riding above the mobile soft keyboard. SSR/desktop guard:
	// bail when there is no window or no visualViewport, leaving kbOffset at 0
	// (the correct no-op). The listener is attached only while open and torn
	// down on close/unmount, resetting the offset.
	useEffect(() => {
		if (!open || !trackKeyboard) return;
		if (typeof window === "undefined") return;
		const vv = window.visualViewport;
		if (!vv) return;
		const update = () => {
			const offset = window.innerHeight - vv.height - (vv.offsetTop ?? 0);
			setKbOffset(Math.max(0, offset));
		};
		vv.addEventListener("resize", update);
		vv.addEventListener("scroll", update);
		update();
		return () => {
			vv.removeEventListener("resize", update);
			vv.removeEventListener("scroll", update);
			setKbOffset(0);
		};
	}, [open, trackKeyboard]);

	const backdrop = useBackdropPress(() => {
		if (closeOnBackdropClick) onClose();
	});

	if (!open) return null;

	// A `.dark` wrapper is added only when the caller asks for dark on a light page.
	// On a dark page the tokens already reach the portal, and a wrapper would
	// re-declare the default brand's dark tokens over a theme set at the root —
	// see needsDarkWrapper in _internals/darkContext.
	const isDark = dark === true && !isDarkContext();

	const sheetEl = (
		<>
			<div
				className="ds-atom-bottomsheet-backdrop"
				data-testid="bottomsheet-backdrop"
				{...backdrop}
			>
				<div
					ref={composedPanelRef}
					className={["ds-atom-bottomsheet", className].filter(Boolean).join(" ")}
					data-height={height}
					data-dragging={dragging ? "true" : undefined}
					role={dialogRole}
					aria-modal="true"
					aria-label={titleId ? undefined : ariaLabel}
					aria-labelledby={titleId}
					aria-describedby={descId}
					style={{
						...style,
						...(dragOffset > 0 ? { transform: `translateY(${dragOffset}px)` } : null),
					}}
					tabIndex={-1}
				>
					<div
						className="ds-atom-bottomsheet-handle"
						aria-hidden="true"
						onPointerDown={handleHandlePointerDown}
						onPointerMove={handleHandlePointerMove}
						onPointerUp={handleHandlePointerUp}
						onPointerCancel={handleHandlePointerCancel}
					/>
					{title ? (
						<header id={titleId} className="ds-atom-bottomsheet-hd">
							{title}
						</header>
					) : null}
					{description ? (
						<div id={descId} className="ds-atom-bottomsheet-desc">
							{description}
						</div>
					) : null}
					<div className="ds-atom-bottomsheet-body">{children}</div>
					{footer ? (
						<footer
							className="ds-atom-bottomsheet-ft"
							style={kbOffset > 0 ? { paddingBottom: `${kbOffset}px` } : undefined}
						>
							{footer}
						</footer>
					) : null}
					{/* A screen reader on a phone has no Escape key and cannot swipe the
					    handle. Last in the sheet so it does not take the opening focus, and
					    visible once focused. */}
					<button
						type="button"
						className="ds-visually-hidden-focusable ds-atom-bottomsheet-close"
						onClick={onClose}
					>
						Close
					</button>
				</div>
			</div>
		</>
	);

	return <DSPortal>{isDark ? <div className="dark">{sheetEl}</div> : sheetEl}</DSPortal>;
}
