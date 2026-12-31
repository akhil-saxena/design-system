import { type FocusEvent, useMemo, useRef } from "react";

export interface PausableTimer {
	pause: () => void;
	resume: () => void;
	clear: () => void;
}

/** A timeout that can be held and carries on from where it stopped. */
export function startPausableTimer(fn: () => void, ms: number): PausableTimer {
	let remaining = ms;
	let startedAt = 0;
	let handle: number | null = null;
	const clear = () => {
		if (handle !== null) window.clearTimeout(handle);
		handle = null;
	};
	const resume = () => {
		if (handle !== null) return;
		startedAt = Date.now();
		handle = window.setTimeout(() => {
			handle = null;
			fn();
		}, remaining);
	};
	const pause = () => {
		if (handle === null) return;
		clear();
		remaining = Math.max(0, remaining - (Date.now() - startedAt));
	};
	resume();
	return { pause, resume, clear };
}

/**
 * Handlers that hold a timed message while it is hovered or holds focus, so it does
 * not leave while someone is reading it or reaching for its button (WCAG 2.2.1).
 */
export function useHoldWhileInUse(onHold: () => void, onRelease: () => void) {
	const state = useRef({ hovered: false, focused: false });
	const cb = useRef({ onHold, onRelease });
	cb.current = { onHold, onRelease };
	return useMemo(() => {
		const release = () => {
			if (!state.current.hovered && !state.current.focused) cb.current.onRelease();
		};
		return {
			onMouseEnter: () => {
				state.current.hovered = true;
				cb.current.onHold();
			},
			onMouseLeave: () => {
				state.current.hovered = false;
				release();
			},
			onFocus: () => {
				state.current.focused = true;
				cb.current.onHold();
			},
			onBlur: (e: FocusEvent<HTMLElement>) => {
				if (e.currentTarget.contains(e.relatedTarget as Node | null)) return;
				state.current.focused = false;
				release();
			},
		};
	}, []);
}
