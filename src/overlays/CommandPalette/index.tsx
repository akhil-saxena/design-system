import {
	type CSSProperties,
	type ReactNode,
	type Ref,
	useCallback,
	useEffect,
	useId,
	useMemo,
	useRef,
	useState,
} from "react";
import { DSPortal } from "../../_internals/DSPortal";
import { useBackdropPress } from "../../_internals/useBackdropPress";
import { useComposedRefs } from "../../hooks/useComposedRefs";
import { useDismiss } from "../../hooks/useDismiss";
import { useFocusTrap } from "../../hooks/useFocusTrap";
import { useScrollLock } from "../../hooks/useScrollLock";
import { Search } from "../../icons";
import { Kbd } from "../../inputs/Kbd";
import { TextInput } from "../../inputs/TextInput";

// ─── Types ──────────────────────────────────────────────────────────────────

export interface CommandPaletteItem {
	/** Stable identity used as the React key. */
	id: string;
	/** Display label; used for case-insensitive substring filtering. */
	label: string;
	/** Group bucket name; items with the same group cluster under a header. */
	group: string;
	/** Optional ReactNode icon (16–18px recommended). */
	icon?: ReactNode;
	/** Optional keyboard shortcut hint, rendered as a Kbd chip. Hidden on touch devices. */
	shortcut?: string;
	/** Fires when the item is selected (Enter on active row, or click). */
	onSelect: () => void;
}

export interface CommandPaletteProps {
	/** Controls visibility; component returns null when false. */
	open: boolean;
	/** Called when the user dismisses the palette (Escape, backdrop click, item select). */
	onClose: () => void;
	/** Flat list of items; the component derives groups internally. */
	items: CommandPaletteItem[];
	/** Search input placeholder.
	 * @default "Type a command or search…"
	 */
	placeholder?: string;
	/** Optional override text shown when filter has zero matches. Defaults to `No results for "<query>"`. */
	emptyText?: string;
	/** Optional className appended to the panel. */
	className?: string;
	/** Optional inline style applied to the panel. */
	style?: CSSProperties;
	/**
	 * Ref to the CommandPalette panel element. The panel is portaled and only exists
	 * while the overlay is open, so this is `null` when it is closed.
	 */
	ref?: Ref<HTMLDivElement>;
}

// ─── Component ───────────────────────────────────────────────────────────────

export function CommandPalette({
	open,
	onClose,
	items,
	placeholder = "Type a command or search…",
	emptyText,
	className,
	style,
	ref,
}: CommandPaletteProps) {
	// Callback-ref pattern: panel state flips from null to the DOM node when
	// React commits it. Required for portal-mounted nodes — useFocusTrap must
	// receive the node, not a RefObject.
	const [panel, setPanel] = useState<HTMLDivElement | null>(null);
	// The panel already carries an internal callback ref (focus trap and
	// positioning need the live node); composing lets a consumer's ref observe
	// the same element without displacing it.
	const composedPanelRef = useComposedRefs<HTMLDivElement>(setPanel, ref);
	const [query, setQuery] = useState("");
	const [activeIndex, setActiveIndex] = useState(-1);

	// Stable ids wiring the combobox/listbox/option ARIA relationships.
	const baseId = useId();
	const listId = `${baseId}-listbox`;
	// useCallback so the scroll-into-view effect below can depend on it honestly.
	// As a plain arrow it was re-created every render, so that effect re-ran on
	// every render instead of only when activeIndex changed.
	const optionId = useCallback((idx: number) => `${baseId}-option-${idx}`, [baseId]);

	// Live ref to the listbox so we can scrollIntoView the active option.
	const listRef = useRef<HTMLDivElement | null>(null);

	useFocusTrap(panel, open);

	// Body scroll-lock while open — reference-counted so nested overlays
	// (a ConfirmDialog raised from this surface) release correctly.
	useScrollLock(open);
	useDismiss(open, onClose);

	// Matches, clustered by group. `filtered` is the same list in the order it is
	// drawn. Counting positions in the original order instead ran a different command
	// from the highlighted one whenever a group's items were not next to each other.
	const { groups, filtered } = useMemo(() => {
		const q = query.trim().toLowerCase();
		const byGroup = new Map<string, CommandPaletteItem[]>();
		for (const item of items) {
			if (q && !item.label.toLowerCase().includes(q)) continue;
			const list = byGroup.get(item.group);
			if (list) list.push(item);
			else byGroup.set(item.group, [item]);
		}
		const groups = [...byGroup].map(([name, list]) => ({ name, items: list }));
		return { groups, filtered: groups.flatMap((g) => g.items) };
	}, [items, query]);

	// Reset activeIndex when query changes — prevents stale index pointing past filtered.length
	// biome-ignore lint/correctness/useExhaustiveDependencies: `query` is the change trigger, not a value read inside the effect. Removing it, as the rule suggests, would run the reset once on mount and never again.
	useEffect(() => {
		setActiveIndex(-1);
	}, [query]);

	// Reset state when palette closes
	useEffect(() => {
		if (!open) {
			setQuery("");
			setActiveIndex(-1);
		}
	}, [open]);

	// Scroll the active option into view whenever it changes (keeps the
	// screen-reader-tracked aria-activedescendant visually in range).
	useEffect(() => {
		if (activeIndex < 0 || !listRef.current) return;
		const el = listRef.current.querySelector<HTMLElement>(`#${CSS.escape(optionId(activeIndex))}`);
		// scrollIntoView is unavailable in some environments (e.g. jsdom) — guard it.
		el?.scrollIntoView?.({ block: "nearest" });
	}, [activeIndex, optionId]);

	// Document-level keyboard handler — only active when open
	useEffect(() => {
		if (!open) return;
		// Escape is handled by useDismiss above; this listener owns only the
		// list-navigation keys.
		function onKey(e: KeyboardEvent) {
			// Enter and the arrows belong to the input method while it is composing.
			if (e.isComposing) return;
			if (e.key === "ArrowDown") {
				e.preventDefault();
				setActiveIndex((i) => Math.min(filtered.length - 1, i + 1));
				return;
			}
			if (e.key === "ArrowUp") {
				e.preventDefault();
				// Stay at -1 (no selection) if user presses ArrowUp before any
				// ArrowDown — clamp at 0 only when there is already a selection.
				setActiveIndex((i) => (i <= 0 ? i : i - 1));
				return;
			}
			if (e.key === "Enter") {
				if (activeIndex >= 0 && activeIndex < filtered.length) {
					e.preventDefault();
					const item = filtered[activeIndex];
					if (item) {
						item.onSelect();
						onClose();
					}
				}
			}
		}
		document.addEventListener("keydown", onKey);
		return () => document.removeEventListener("keydown", onKey);
	}, [open, filtered, activeIndex, onClose]);

	const backdrop = useBackdropPress(onClose);

	if (!open) return null;

	// Flat-index counter for keyboard navigation across groups
	let flatIdx = 0;

	return (
		<DSPortal>
			<div
				className="ds-atom-modal-backdrop"
				style={{ alignItems: "flex-start", paddingTop: "15vh" }}
				{...backdrop}
			>
				<div
					ref={composedPanelRef}
					// biome-ignore lint/a11y/useSemanticElements: role="dialog" + aria-modal is the standard ARIA pattern; native <dialog> conflicts with DSPortal mounting + keyboard navigation
					role="dialog"
					aria-modal="true"
					aria-label="Command palette"
					className={`ds-atom-cmd-panel${className ? ` ${className}` : ""}`}
					style={style}
					tabIndex={-1}
				>
					{/* Composes TextInput rather than a bare <input> plus a hand-rolled
					    search SVG and a sibling Kbd: the icon and kbd affixes, the focus
					    ring and the placeholder colour all come from the primitive. The
					    class flattens the field chrome into a flush header row. */}
					<TextInput
						// autoFocus is deliberate: a command palette is a search-first overlay,
						// so focus must land on the field when it opens.
						autoFocus
						className="ds-atom-cmd-search"
						icon={<Search size={16} />}
						kbd={<Kbd size="sm">ESC</Kbd>}
						placeholder={placeholder}
						value={query}
						onChange={(e) => setQuery(e.target.value)}
						aria-label="Search commands"
						role="combobox"
						aria-expanded={filtered.length > 0}
						aria-controls={listId}
						aria-autocomplete="list"
						aria-activedescendant={
							activeIndex >= 0 && activeIndex < filtered.length ? optionId(activeIndex) : undefined
						}
						data-testid="commandpalette-input"
					/>
					{/* biome-ignore lint/a11y/useFocusableInteractive: in the combobox+listbox pattern focus stays on the input via aria-activedescendant; the listbox itself must NOT be focusable */}
					{/* biome-ignore lint/a11y/useSemanticElements: role="listbox" is the ARIA combobox pattern; no native HTML element pairs aria-activedescendant-driven option selection with the existing styled container */}
					<div ref={listRef} id={listId} role="listbox" className="ds-atom-cmd-list">
						{filtered.length === 0 ? (
							<div className="ds-atom-cmd-empty">{emptyText ?? `No results for "${query}"`}</div>
						) : (
							groups.map((g) => (
								// biome-ignore lint/a11y/useSemanticElements: role="group" inside a listbox clusters options under a labelled header per the ARIA listbox pattern; <fieldset> is form-only and cannot live inside role="listbox"
								<div key={g.name} role="group" aria-label={g.name}>
									<div className="ds-atom-cmd-group" aria-hidden="true">
										{g.name}
									</div>
									{g.items.map((item) => {
										const myIndex = flatIdx++;
										const isActive = myIndex === activeIndex;
										return (
											<button
												key={item.id}
												type="button"
												id={optionId(myIndex)}
												// biome-ignore lint/a11y/useSemanticElements: role="option" on a <button> keeps the existing focusable/clickable element while making aria-selected valid for the combobox+listbox pattern
												role="option"
												className="ds-atom-cmd-item"
												data-active={isActive ? "true" : undefined}
												aria-selected={isActive}
												onClick={() => {
													item.onSelect();
													onClose();
												}}
												// Focus stays in the search field; Tab should not walk the results.
												tabIndex={-1}
												// Move, not enter: scrolling with the arrow keys slides rows under a
												// resting pointer, which stole the highlight.
												onMouseMove={() => setActiveIndex(myIndex)}
											>
												{item.icon ? (
													<span className="ds-atom-cmd-item-icon">{item.icon}</span>
												) : null}
												<span className="ds-atom-cmd-item-label">{item.label}</span>
												{item.shortcut ? (
													<span className="ds-atom-cmd-item-shortcut">
														<Kbd size="sm" hint>
															{item.shortcut}
														</Kbd>
													</span>
												) : null}
											</button>
										);
									})}
								</div>
							))
						)}
					</div>
				</div>
			</div>
		</DSPortal>
	);
}
