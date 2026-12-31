import { type CSSProperties, type ReactNode, type Ref, useId, useRef, useState } from "react";
import { DSDropdown } from "../../_internals/DSDropdown";
import { useComposedRefs } from "../../hooks/useComposedRefs";
import { Clock } from "../../icons";
import { Field, useField } from "../Field";
import { TextInput } from "../TextInput";
export interface AutocompleteProps<T> {
	/** Controlled text value of the input field. */
	value: string;
	/** Called on every keystroke with the new input string. */
	onValueChange: (q: string) => void;
	/** Consumer-filtered list of items to show; Autocomplete never filters internally. */
	items: T[];
	/** Optional array of recently-used items shown when the input is empty and focused. */
	recentItems?: T[];
	/** Called when the user selects an item from the dropdown. */
	onSelect: (item: T) => void;
	/** When provided, shows a "+ Add …" button when `items` is empty; called with the current query. */
	onCreate?: (query: string) => void;
	/** Extracts a display string from an item for rendering and type-ahead. */
	getItemLabel: (item: T) => string;
	/** Extracts a unique React key string from an item. */
	getItemKey: (item: T) => string;
	/** Custom render function for each option row; receives the item and whether it is keyboard-active. */
	renderItem?: (item: T, isActive: boolean) => ReactNode;
	/** Placeholder text shown in the empty input.
	 * @default "Search…"
	 */
	placeholder?: string;
	/** Visible label above the field, wired to it. */
	label?: ReactNode;
	/** Accessible name, when there is no visible `label`. Falls back to the placeholder. */
	ariaLabel?: string;
	/** Disables the field and keeps the list closed. */
	disabled?: boolean;
	/** Additional className applied to the underlying `<input>` element. */
	className?: string;
	/** Inline styles applied to the underlying `<input>` element. */
	style?: CSSProperties;
	/**
	 * Ref to the underlying `<input>`, for focus management and form libraries
	 * that register controls by ref (react-hook-form et al).
	 *
	 * Declared as a prop rather than via `forwardRef` because this component is
	 * generic in `T`: `forwardRef` erases type parameters, so wrapping it would
	 * force every consumer to annotate `T` by hand. React 19 treats `ref` as an
	 * ordinary prop, which keeps inference intact.
	 */
	ref?: Ref<HTMLInputElement>;
	/** Helper text under the control, wired to `aria-describedby`. */
	hint?: ReactNode;
	/** Applies the error state. Implied by `errorMessage`. */
	error?: boolean;
	/** Validation message under the control; sets `aria-invalid` and is announced. */
	errorMessage?: ReactNode;
	/**
	 * Show a loading row instead of the options while results are being fetched.
	 * Without it an async list that had not arrived rendered "No results", which
	 * tells the user their query matched nothing rather than that nothing has
	 * come back yet.
	 */
	loading?: boolean;
	/** Text shown while `loading`. @default "Loading…" */
	loadingText?: string;
}

/**
 * Generic combobox primitive (DS-52, D-521). Consumer-filtered items +
 * optional recents + optional create-as-new. Composes DSDropdown helper.
 *
 * Filtering is consumer-controlled: caller filters `items` prop before
 * passing - Autocomplete never filters internally. Recents are also
 * consumer-provided (no internal localStorage) per D-521.
 *
 * Behavior:
 * - Empty input + focus + non-empty `recentItems` → dropdown shows
 *   `RECENT` header + recent items prefixed with a Clock icon.
 * - Empty input + empty/absent `recentItems` → dropdown stays closed.
 * - Non-empty input + items=[] + `onCreate` provided → dropdown shows
 *   a single `+ Add "{query}" as new` button outside the listbox
 *   (plain `<button>`, NOT `role=option` - listbox semantic preserved).
 * - Non-empty input + items=[] + no `onCreate` → "No results" empty state.
 *
 * ARIA per D-501: native `<input>` trigger with `role="combobox"`,
 * `aria-autocomplete="list"`, `aria-expanded`, `aria-controls`.
 * Listbox uses `<ul role="listbox">` + `<li role="option">` items.
 */
export function Autocomplete<T>({
	value,
	onValueChange,
	items,
	recentItems,
	onSelect,
	onCreate,
	getItemLabel,
	getItemKey,
	renderItem,
	placeholder = "Search…",
	label,
	ariaLabel,
	disabled = false,
	className,
	style,
	loading = false,
	loadingText = "Loading…",
	ref,
	hint,
	error,
	errorMessage,
}: AutocompleteProps<T>) {
	// Internal ref drives focus-return and the dropdown anchor; the composed ref
	// also hands the node to the consumer.
	const inputRef = useRef<HTMLInputElement | null>(null);
	const composedRef = useComposedRefs<HTMLInputElement>(inputRef, ref);
	const [open, setOpen] = useState(false);
	const [activeIndex, setActiveIndex] = useState(0);
	const listId = useId();
	const optionIdBase = useId();
	const optionId = (i: number) => `${optionIdBase}-${i}`;

	const queryEmpty = value.trim() === "";
	const hasRecents = (recentItems?.length ?? 0) > 0;
	const showRecents = open && queryEmpty && hasRecents;
	const displayed = showRecents ? (recentItems as T[]) : items;
	// `loading` suppresses both the create affordance and the empty state: neither
	// is true yet while results are still in flight.
	const showCreate = open && !loading && !queryEmpty && items.length === 0 && !!onCreate;
	const showNoResults = open && !loading && !queryEmpty && items.length === 0 && !onCreate;

	const itemCount = showCreate || loading ? 0 : displayed.length;
	// The panel is shown only when it has something in it. `open` alone used to
	// decide, so a cleared query with no recents opened an empty bordered box.
	const panelOpen = open && !disabled && (loading || showCreate || showNoResults || itemCount > 0);

	function handleFocus() {
		if (queryEmpty && hasRecents) setOpen(true);
		else if (!queryEmpty) setOpen(true);
	}

	function handleSelect(idx: number) {
		const it = displayed[idx];
		if (it) {
			onSelect(it);
			setOpen(false);
		}
	}

	function handleCreate() {
		if (onCreate) {
			onCreate(value);
			setOpen(false);
		}
	}

	const renderOption = (it: T, i: number) => (
		// biome-ignore lint/a11y/useFocusableInteractive: combobox listbox option is non-tabbable; aria-activedescendant on the input drives active-option focus per D-501
		// biome-ignore lint/a11y/useKeyWithClickEvents: keyboard navigation centralized at document level in DSDropdown (ArrowUp/Down/Enter/Escape); onClick is the mouse equivalent
		<li
			key={getItemKey(it)}
			id={optionId(i)}
			// biome-ignore lint/a11y/useFocusableInteractive: combobox listbox option is non-tabbable; aria-activedescendant on the input drives active-option focus per D-501
			// biome-ignore lint/a11y/noNoninteractiveElementToInteractiveRole: D-501 mandates <li role="option"> inside listbox
			// biome-ignore lint/a11y/useSemanticElements: native <option> only valid inside <select>; combobox spec requires <li role="option"> per D-501
			role="option"
			aria-selected={i === activeIndex}
			className={`ds-atom-autocomplete-option${i === activeIndex ? " is-active" : ""}`}
			onMouseEnter={() => setActiveIndex(i)}
			onClick={() => handleSelect(i)}
		>
			{showRecents ? (
				<Clock size={13} aria-hidden="true" className="ds-atom-autocomplete-clock" />
			) : null}
			{renderItem ? renderItem(it, i === activeIndex) : <span>{getItemLabel(it)}</span>}
		</li>
	);

	const listbox = (
		// biome-ignore lint/a11y/useFocusableInteractive: combobox listbox is not focusable; aria-activedescendant on the input drives active-option focus per D-501
		<ul
			id={listId}
			className="ds-atom-autocomplete-list"
			// biome-ignore lint/a11y/useFocusableInteractive: combobox listbox is not focusable; aria-activedescendant on the input drives active-option focus per D-501
			// biome-ignore lint/a11y/noNoninteractiveElementToInteractiveRole: D-501 mandates <ul role="listbox"> for combobox semantic
			// biome-ignore lint/a11y/useSemanticElements: native <select> can't host combobox/listbox composition; ARIA listbox is the spec'd path per D-501
			role="listbox"
		>
			{displayed.map((it, i) => renderOption(it, i))}
		</ul>
	);

	const wiring = useField({ error, errorMessage, hint });

	// Tabbing out of the field closes the list. Nothing did: the panel is portaled,
	// so it stayed open over the page after focus had moved to the next field. Focus
	// moving into the panel (the "add as new" button) keeps it open.
	function handleBlur(e: React.FocusEvent<HTMLInputElement>) {
		const next = e.relatedTarget as HTMLElement | null;
		if (next?.closest(".ds-atom-dropdown")) return;
		setOpen(false);
	}

	// Enter on a value that matches nothing creates it. DSDropdown leaves Enter alone
	// when there is no option to pick, so inside a <form> it submitted the form with
	// the "add as new" row still on screen.
	function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
		if (e.key === "Enter" && showCreate) {
			e.preventDefault();
			handleCreate();
		}
	}

	const content = (
		<>
			<TextInput
				ref={composedRef}
				type="text"
				className={`ds-atom-autocomplete${className ? ` ${className}` : ""}`}
				role="combobox"
				aria-autocomplete="list"
				// `error`, not `aria-invalid`: TextInput builds its own aria-invalid
				// after spreading rest, so the attribute passed through here loses.
				error={wiring.invalid}
				aria-describedby={wiring.describedBy}
				id={wiring.controlId}
				// A visible label names the field through <label for>; otherwise the
				// placeholder is the fallback, so the combobox is never unnamed.
				aria-label={label ? undefined : (ariaLabel ?? placeholder)}
				disabled={disabled}
				aria-expanded={panelOpen}
				// Only while the listbox is in the document.
				aria-controls={panelOpen && itemCount > 0 ? listId : undefined}
				aria-activedescendant={panelOpen && itemCount > 0 ? optionId(activeIndex) : undefined}
				placeholder={placeholder}
				value={value}
				onChange={(e) => {
					onValueChange(e.target.value);
					setOpen(true);
					setActiveIndex(0);
				}}
				onFocus={handleFocus}
				onBlur={handleBlur}
				onKeyDown={handleKeyDown}
				style={style}
			/>
			<DSDropdown
				anchorRef={inputRef}
				open={panelOpen}
				keepAnchorFocus
				onOpenChange={setOpen}
				activeIndex={activeIndex}
				onActiveIndexChange={setActiveIndex}
				itemCount={itemCount}
				onSelect={handleSelect}
				typeAheadGetText={(i) => (displayed[i] ? getItemLabel(displayed[i]) : "")}
			>
				{showRecents ? <div className="ds-atom-autocomplete-section-header">RECENT</div> : null}
				{loading ? (
					// aria-live because the listbox is never focused (activedescendant
					// pattern), so nothing else would announce the change.
					<div className="ds-atom-autocomplete-empty" aria-live="polite">
						{loadingText}
					</div>
				) : showCreate ? (
					<button type="button" className="ds-atom-autocomplete-create" onClick={handleCreate}>
						+ Add "{value}" as new
					</button>
				) : showNoResults ? (
					<div className="ds-atom-autocomplete-empty">No results</div>
				) : (
					listbox
				)}
			</DSDropdown>
		</>
	);

	if (!label && !hint && !errorMessage) return content;

	return (
		<Field label={label} hint={hint} errorMessage={errorMessage} wiring={wiring}>
			{content}
		</Field>
	);
}
