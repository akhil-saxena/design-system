import { useEffect } from "react";

interface ShortcutOptions {
	enabled?: boolean;
	preventDefault?: boolean;
	target?: HTMLElement | Window;
}

const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);

interface ParsedCombo {
	key: string;
	mod: boolean;
	ctrl: boolean;
	shift: boolean;
	alt: boolean;
}

function parseCombo(combo: string): ParsedCombo {
	const parts = combo
		.toLowerCase()
		.split("+")
		.map((p) => p.trim());
	const out: ParsedCombo = {
		key: "",
		mod: false,
		ctrl: false,
		shift: false,
		alt: false,
	};
	for (const p of parts) {
		if (p === "mod") out.mod = true;
		else if (p === "ctrl") out.ctrl = true;
		else if (p === "shift") out.shift = true;
		else if (p === "alt" || p === "opt") out.alt = true;
		else out.key = p;
	}
	return out;
}

/** The physical key for a letter or digit, which Option on macOS does not rewrite. */
function codeFor(key: string): string | null {
	if (/^[a-z]$/.test(key)) return `Key${key.toUpperCase()}`;
	if (/^[0-9]$/.test(key)) return `Digit${key}`;
	return null;
}

function keyMatches(e: KeyboardEvent, combo: ParsedCombo): boolean {
	if (e.key.toLowerCase() === combo.key) return true;
	// Option+T types "†" on a Mac, so `e.key` never equals "t" while Alt is held.
	return combo.alt && e.altKey && e.code === codeFor(combo.key);
}

/** "?", "+" and the like can only be typed with Shift, so Shift is part of the key itself. */
function isTypedWithShift(key: string): boolean {
	return key.length === 1 && !/[a-z0-9]/.test(key);
}

function matches(e: KeyboardEvent, combo: ParsedCombo): boolean {
	if (!keyMatches(e, combo)) return false;

	// Modifiers must match exactly: a plain "s" must not also fire on Cmd+S.
	const wantsMeta = combo.mod && isMac;
	const wantsCtrl = combo.ctrl || (combo.mod && !isMac);
	if (e.metaKey !== wantsMeta) return false;
	if (e.ctrlKey !== wantsCtrl) return false;
	if (e.altKey !== combo.alt) return false;

	if (combo.shift) return e.shiftKey;
	return !e.shiftKey || isTypedWithShift(combo.key);
}

/**
 * Bind a keyboard shortcut. Use "mod+k" for Cmd-on-Mac, Ctrl-on-Win/Linux.
 * Used by CommandPalette (Phase 17 - ⌘K), Modal Esc-to-close (Phase 14).
 */
export function useKeyboardShortcut(
	combo: string | string[],
	handler: (e: KeyboardEvent) => void,
	options: ShortcutOptions = {},
): void {
	const { enabled = true, preventDefault = false, target } = options;
	useEffect(() => {
		if (!enabled) return;
		const combos = (Array.isArray(combo) ? combo : [combo]).map(parseCombo);
		const t: EventTarget = target ?? (typeof window !== "undefined" ? window : ({} as EventTarget));
		function listener(ev: Event) {
			const e = ev as KeyboardEvent;
			if (combos.some((c) => matches(e, c))) {
				if (preventDefault) e.preventDefault();
				handler(e);
			}
		}
		t.addEventListener("keydown", listener);
		return () => {
			t.removeEventListener("keydown", listener);
		};
	}, [combo, handler, enabled, preventDefault, target]);
}
