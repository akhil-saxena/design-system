import {
	type CSSProperties,
	type ReactNode,
	createContext,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import { DSPortal } from "../../_internals/DSPortal";
import {
	type PausableTimer,
	startPausableTimer,
	useHoldWhileInUse,
} from "../../_internals/pausableTimer";
import { X } from "../../icons";
import { IconButton } from "../../inputs/IconButton";

/**
 * Snackbar — bottom-center, solid-fill action surface. Companion to Toast
 * but with a different intent: snackbars confirm a destructive or
 * reversible action and offer an inline UNDO / RETRY. Toast is for
 * passive notifications; Snackbar pairs with a callback. Single-at-a-time
 * (replaces any active snackbar with FIFO ordering) — never stacks. Solid
 * ink background so the message stays readable over any page chrome
 * (Toast's translucent fill becomes hard to read on top-heavy apps).
 */

/**
 * Semantic tone of the snackbar.
 *
 * Widened to match AlertBanner and Toast, which both offer the full
 * info/success/warning/error set. Snackbar previously stopped at success/error,
 * so a consumer who learned `tone="warning"` on Toast found it did not exist
 * here — the same status concept spelled three different ways across the three
 * feedback components.
 */
export type SnackbarTone = "neutral" | "info" | "success" | "warning" | "error";

export interface SnackbarAction {
	/** Visible label, e.g. "UNDO", "RETRY". Rendered mono caps amber. */
	label: string;
	/** Fires when the action is activated. The snackbar auto-dismisses after. */
	onClick: () => void;
}

export interface SnackbarOptions {
	/** Auto-dismiss after `duration` ms. Default 5000 (longer than Toast — the
	 * user needs time to read + click the action). Pass `Infinity` to disable.
	 * The countdown waits while the snackbar is hovered or holds focus. */
	duration?: number;
	/** Optional inline action (UNDO / RETRY / etc.). Rendered to the right of
	 * the message. Clicking it fires `onClick` then dismisses the snackbar. */
	action?: SnackbarAction;
	/** Visual tone. `"neutral"` (default) for confirmations; the others add a
	 * coloured left edge without changing the ink fill. */
	tone?: SnackbarTone;
	/** Show the explicit dismiss "✕" affordance.
	 *
	 * Default behavior:
	 *   - with `action` → false (the action button doubles as the dismiss path,
	 *     plus the timeout will close it; an extra "✕" is redundant chrome)
	 *   - without `action` → true (otherwise the snackbar would only have the
	 *     timeout as an escape hatch, which is too implicit)
	 *
	 * Pass an explicit boolean to override.
	 */
	dismissible?: boolean;
	/** Render a thin countdown progress bar along the bottom edge that depletes
	 * (width 100% → 0%) linearly over `duration` ms — a visual undo timer
	 * (matches the SoftConfirmToast pattern). Only renders when `true` AND
	 * `duration` is finite. Respects `prefers-reduced-motion: reduce` (the bar
	 * is shown static, no animation). Default `false`. */
	progress?: boolean;
}

interface SnackbarEntry {
	id: number;
	tone: SnackbarTone;
	message: ReactNode;
	action: SnackbarAction | null;
	duration: number;
	dismissible: boolean;
	progress: boolean;
	dismissing: boolean;
}

interface SnackbarApi {
	/** Show a snackbar. Replaces any active snackbar (single-at-a-time). */
	show: (message: ReactNode, opts?: SnackbarOptions) => number;
	dismiss: (id: number) => void;
}

const SnackbarContext = createContext<SnackbarApi | null>(null);

const DEFAULT_DURATION = 5000;
const SLIDE_OUT_MS = 200;

/**
 * useSnackbar — imperative bottom-center action surface hook.
 *
 * Must be called inside a `<SnackbarProvider>`. Throws otherwise.
 *
 *   const snack = useSnackbar();
 *   snack.show("Application deleted.", {
 *     action: { label: "UNDO", onClick: () => restore(row) },
 *   });
 *   snack.show("Saved.", { tone: "success" });
 *   const id = snack.show("...", { duration: Infinity });
 *   snack.dismiss(id);
 */
export function useSnackbar(): SnackbarApi {
	const ctx = useContext(SnackbarContext);
	if (!ctx) {
		throw new Error("useSnackbar must be used within a <SnackbarProvider>");
	}
	return ctx;
}

let nextSnackbarId = 0;

export interface SnackbarProviderProps {
	children: ReactNode;
	/**
	 * Extra space (px) to lift the bottom-center region above fixed chrome —
	 * e.g. a mobile floating action button. Defaults to 0. Pass a responsive
	 * value (0 on desktop, the FAB clearance on mobile) from the consumer.
	 */
	bottomOffset?: number;
}

/**
 * SnackbarProvider — context + DSPortal-mounted region (bottom-center).
 *
 *   <SnackbarProvider>
 *     <App />
 *   </SnackbarProvider>
 *
 * Single-snackbar-at-a-time: calling show() while another is visible
 * dismisses the old one before fading in the new (FIFO swap, not a queue).
 * Mounts a fixed bottom-center region (z-1100) that renders only when a
 * snackbar is active. The region pointer-events:none lets clicks pass to
 * the page; the snackbar itself sets pointer-events:auto.
 */
export function SnackbarProvider({ children, bottomOffset }: SnackbarProviderProps) {
	const [entry, setEntry] = useState<SnackbarEntry | null>(null);
	const dismissTimer = useRef<PausableTimer | null>(null);

	// Stable identity: it only touches a ref, so it has no dependencies. It was a
	// plain function re-created every render and then referenced from three
	// hooks without being declared, which made those hooks' dependency lists
	// dishonest even though the ref access happened to be safe.
	const clearTimer = useCallback(() => {
		dismissTimer.current?.clear();
		dismissTimer.current = null;
	}, []);

	const scheduleRemoval = useCallback(() => {
		window.setTimeout(() => {
			setEntry((prev) => (prev?.dismissing ? null : prev));
		}, SLIDE_OUT_MS);
	}, []);

	// The id on screen, readable outside a state updater.
	const currentId = useRef<number | null>(null);
	currentId.current = entry?.id ?? null;

	const startDismiss = useCallback(
		(id: number) => {
			// A stale id belongs to a snackbar that has already been replaced. It must not
			// touch the current one's timer: clearing it left a snackbar with an action
			// and no close button on screen for good.
			if (currentId.current !== id) return;
			clearTimer();
			setEntry((prev) => {
				if (!prev || prev.id !== id || prev.dismissing) return prev;
				return { ...prev, dismissing: true };
			});
			scheduleRemoval();
		},
		[scheduleRemoval, clearTimer],
	);

	const show = useCallback(
		(message: ReactNode, opts?: SnackbarOptions): number => {
			const id = ++nextSnackbarId;
			const duration = opts?.duration ?? DEFAULT_DURATION;
			const action = opts?.action ?? null;
			// Default: hide the ✕ when an action button is the primary dismiss
			// path; show it otherwise. Explicit `dismissible` prop overrides.
			const dismissible = opts?.dismissible ?? action === null;
			clearTimer();
			setEntry({
				id,
				tone: opts?.tone ?? "neutral",
				message,
				action,
				duration,
				dismissible,
				progress: opts?.progress ?? false,
				dismissing: false,
			});
			if (Number.isFinite(duration)) {
				dismissTimer.current = startPausableTimer(() => startDismiss(id), duration);
			}
			return id;
		},
		[startDismiss, clearTimer],
	);

	const api = useMemo<SnackbarApi>(
		() => ({
			show,
			dismiss: (id) => startDismiss(id),
		}),
		[show, startDismiss],
	);

	useEffect(
		() => () => {
			clearTimer();
		},
		[clearTimer],
	);

	return (
		<SnackbarContext.Provider value={api}>
			{children}
			{entry ? (
				<DSPortal>
					<section
						className="ds-atom-snackbar-region"
						aria-label="Action confirmations"
						style={
							bottomOffset
								? ({
										"--ds-snackbar-offset": `${bottomOffset}px`,
									} as CSSProperties)
								: undefined
						}
					>
						<SnackbarNode
							// A new message is a new element, so its entrance and countdown restart.
							key={entry.id}
							entry={entry}
							onHold={() => dismissTimer.current?.pause()}
							onRelease={() => dismissTimer.current?.resume()}
							onAction={() => {
								// A double click must not undo twice while it slides out.
								if (entry.action && !entry.dismissing) {
									entry.action.onClick();
									startDismiss(entry.id);
								}
							}}
							onDismiss={() => startDismiss(entry.id)}
						/>
					</section>
				</DSPortal>
			) : null}
		</SnackbarContext.Provider>
	);
}

interface SnackbarNodeProps {
	entry: SnackbarEntry;
	onAction: () => void;
	onDismiss: () => void;
	onHold: () => void;
	onRelease: () => void;
}

// Bar colours, on a fill of solid `--ink`. Neutral and warning use the vivid amber:
// under a monochrome brand the plain accent IS the ink, so the bar would vanish.
const PROGRESS_COLOR: Record<SnackbarTone, string> = {
	neutral: "var(--amber-vivid)",
	info: "var(--blue)",
	success: "var(--green)",
	warning: "var(--amber-vivid)",
	error: "var(--red)",
};

// Component-scoped keyframe (depletes width 100% → 0%). Scoped name avoids
// colliding with any host-app `@keyframes` and with the slidein/slideout
// keyframes already defined in primitives.css. Inline so the Snackbar folder
// stays self-contained (primitives.css is off-limits for this change).
const PROGRESS_STYLE = `
@keyframes ds-atom-snackbar-progress {
	from { transform: scaleX(1); }
	to { transform: scaleX(0); }
}
.ds-atom-snackbar:hover .ds-atom-snackbar-progress,
.ds-atom-snackbar:focus-within .ds-atom-snackbar-progress {
	animation-play-state: paused !important;
}
@media (prefers-reduced-motion: reduce) {
	.ds-atom-snackbar-progress {
		animation: none !important;
		transform: scaleX(1) !important;
	}
}
`;

function SnackbarNode({ entry, onAction, onDismiss, onHold, onRelease }: SnackbarNodeProps) {
	const hold = useHoldWhileInUse(onHold, onRelease);
	const role = entry.tone === "error" ? "alert" : "status";
	const ariaLive = role === "alert" ? "assertive" : "polite";
	// Only render the depleting bar when explicitly requested AND there is a
	// finite countdown to depict. Infinite/persistent snackbars have no timer
	// to visualize.
	const showProgress = entry.progress && Number.isFinite(entry.duration);
	return (
		<div
			className="ds-atom-snackbar"
			data-tone={entry.tone}
			data-dismissing={entry.dismissing ? "true" : undefined}
			role={role}
			aria-live={ariaLive}
			{...hold}
			// position/overflow set inline (primitives.css is off-limits) so the
			// absolutely-positioned bar clips to the snackbar's rounded corners.
			style={showProgress ? { position: "relative", overflow: "hidden" } : undefined}
		>
			<span className="ds-atom-snackbar-msg">{entry.message}</span>
			{entry.action ? (
				<button type="button" className="ds-atom-snackbar-action" onClick={onAction}>
					{entry.action.label}
				</button>
			) : null}
			{entry.dismissible ? (
				<IconButton
					size="sm"
					className="ds-atom-snackbar-close"
					label="Dismiss"
					icon={<X size={14} />}
					onClick={onDismiss}
				/>
			) : null}
			{showProgress ? (
				<>
					<style>{PROGRESS_STYLE}</style>
					<span
						className="ds-atom-snackbar-progress"
						data-testid="ds-atom-snackbar-progress"
						aria-hidden="true"
						style={{
							position: "absolute",
							left: 0,
							bottom: 0,
							height: 2,
							width: "100%",
							transformOrigin: "left",
							background: PROGRESS_COLOR[entry.tone],
							// Pause depletion once dismissing so the slide-out reads cleanly.
							animation: entry.dismissing
								? undefined
								: `ds-atom-snackbar-progress ${entry.duration}ms linear forwards`,
						}}
					/>
				</>
			) : null}
		</div>
	);
}
