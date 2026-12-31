import { type RefObject, useState } from "react";
import { X } from "../../icons";
import { Button } from "../../inputs/Button";
import { Popover } from "../../overlays/Popover";
// ─── DS-76: Coachmark - anchored first-run hint ────────────────────────────

export interface CoachmarkProps {
	/** Ref to the element being highlighted */
	anchorRef: RefObject<HTMLElement | null>;
	title: string;
	desc?: string;
	/** Current step number (1-based) */
	step?: number;
	/** Total steps in the coachmark sequence */
	total?: number;
	onNext?: () => void;
	onDone?: () => void;
	/**
	 * localStorage key for persist-dismiss state.
	 * Omit or pass null to disable persistence.
	 */
	storageKey?: string | null;
	placement?: "bottom-start" | "bottom-end" | "top-start" | "top-end";
}

// Storage can throw: Safari private mode, a blocked third-party frame, a full quota.
// A coachmark is an extra, so it must never take the page down over that.
function readDismissed(storageKey: string | null | undefined): boolean {
	if (typeof window === "undefined" || !storageKey) return false;
	try {
		return localStorage.getItem(storageKey) === "dismissed";
	} catch {
		return false;
	}
}

function rememberDismissed(storageKey: string | null | undefined): void {
	if (typeof window === "undefined" || !storageKey) return;
	try {
		localStorage.setItem(storageKey, "dismissed");
	} catch {
		// Not remembered; it will show again next visit.
	}
}

export function Coachmark({
	anchorRef,
	title,
	desc,
	step,
	total,
	onNext,
	onDone,
	storageKey,
	placement = "bottom-start",
}: CoachmarkProps) {
	const [dismissed, setDismissed] = useState<boolean>(() => readDismissed(storageKey));

	function dismiss() {
		setDismissed(true);
		rememberDismissed(storageKey);
	}

	// Finishing the tour closes it and remembers that, the same as dismissing it.
	// "Done" used to call onDone only, so a completed tour came back on the next visit.
	function finish() {
		onDone?.();
		dismiss();
	}

	const isLastStep = step !== undefined && total !== undefined && step >= total;
	const hasSteps = step !== undefined && total !== undefined;

	return (
		<Popover
			anchorRef={anchorRef}
			open={!dismissed}
			onOpenChange={(open) => {
				if (!open) dismiss();
			}}
			placement={placement}
			// The panel is a dialog; without a name it is an aria-dialog-name
			// violation. The coachmark's own title is the natural name.
			ariaLabel={title}
		>
			<div className="ds-atom-coachmark">
				{/* Header: title + dismiss */}
				<div className="ds-atom-coachmark-header">
					<div className="ds-atom-coachmark-title">{title}</div>
					<Button variant="ghost" size="xs" onClick={dismiss} aria-label="Dismiss">
						<X size={12} />
					</Button>
				</div>

				{desc && <div className="ds-atom-coachmark-desc">{desc}</div>}

				{/* Footer: step dots + actions */}
				{hasSteps && (
					<div className="ds-atom-coachmark-footer">
						{/* Step dots */}
						<div
							className="ds-atom-coachmark-dots"
							role="img"
							aria-label={`Step ${step} of ${total}`}
						>
							{Array.from({ length: total ?? 0 }, (_, i) => (
								<span
									// biome-ignore lint/suspicious/noArrayIndexKey: step dots are positional by design; no stable ID available
									key={i}
									className="ds-atom-coachmark-dot"
									data-active={i === (step ?? 1) - 1 ? "true" : "false"}
								/>
							))}
						</div>

						{/* Next / Done */}
						<div className="ds-atom-coachmark-actions">
							{isLastStep ? (
								<Button size="xs" variant="primary" onClick={finish}>
									Done
								</Button>
							) : (
								<Button size="xs" variant="primary" onClick={onNext}>
									Next
								</Button>
							)}
						</div>
					</div>
				)}
			</div>
		</Popover>
	);
}
