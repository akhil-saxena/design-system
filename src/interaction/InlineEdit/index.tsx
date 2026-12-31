import { type CSSProperties, useEffect, useRef, useState } from "react";
import { TextInput } from "../../inputs/TextInput";
import { Textarea } from "../../inputs/Textarea";
import { FieldError } from "../../patterns/FormValidation";
type InlineEditState = "idle" | "editing" | "saving" | "error";

export interface InlineEditProps {
	/** Current display value. */
	value: string;
	/**
	 * Called with the new value when the user commits (Enter key or blur).
	 * Return a Promise to trigger the saving state. If the Promise rejects,
	 * the component enters error state with the rejection message.
	 */
	onSave: (value: string) => Promise<void> | void;
	/** When true, renders a textarea instead of a single-line input.
	 * @default false
	 */
	multiline?: boolean;
	/** Placeholder shown in idle state when value is empty. */
	placeholder?: string;
	/** When true, the idle span is not clickable (no editing allowed).
	 * @default false
	 */
	disabled?: boolean;
	/**
	 * Accessible name for the idle trigger, and for the input once editing (F-15-8).
	 *
	 * Say **what is being edited**, not what the interaction is. The default
	 * "Click to edit" describes the interaction, which `role="button"` already
	 * conveys — so seven rows on one screen announced the same three words and a
	 * screen-reader user could not tell which field they were on. "Site title"
	 * tells them.
	 *
	 * Named to match the sibling `InlineEditField`, which already requires one.
	 * Optional here, defaulting to the previous string, so every existing call site
	 * is unchanged.
	 *
	 * @default "Click to edit"
	 */
	ariaLabel?: string;
	className?: string;
	style?: CSSProperties;
}

/**
 * InlineEdit (DS-77) - click-to-edit pattern with optimistic save + error recovery.
 *
 * State machine:
 *   idle     → click / Enter / Space → editing
 *   editing  → Enter                 → saving
 *   editing  → Escape / blur         → idle (restored original)
 *   saving   → onSave resolves       → idle
 *   saving   → onSave rejects        → error (input re-enabled with last draft)
 *   error    → Escape / blur         → idle (restored original)
 *   error    → Enter                 → saving (retry)
 *
 * Blur always cancels (reverts), matching the handoff spec for click-to-edit
 * in table cells and inline fields.
 */
export function InlineEdit({
	value,
	onSave,
	multiline = false,
	placeholder,
	disabled = false,
	ariaLabel,
	className,
	style,
}: InlineEditProps) {
	const [state, setState] = useState<InlineEditState>("idle");
	const [draft, setDraft] = useState(value);
	const [errorMsg, setErrorMsg] = useState<string | null>(null);
	const inputRef = useRef<HTMLInputElement>(null);
	const textareaRef = useRef<HTMLTextAreaElement>(null);
	const triggerRef = useRef<HTMLSpanElement>(null);
	// Saving or cancelling from the keyboard removes the focused field. Focus goes back
	// to the text; leaving by clicking or tabbing elsewhere keeps the new place.
	const returnFocus = useRef(false);

	useEffect(() => {
		if (state !== "idle" || !returnFocus.current) return;
		returnFocus.current = false;
		triggerRef.current?.focus();
	}, [state]);

	// Sync draft with external value changes when in idle state
	useEffect(() => {
		if (state === "idle") setDraft(value);
	}, [value, state]);

	// Auto-focus and select when entering editing state
	useEffect(() => {
		if (state === "editing" || state === "error") {
			if (multiline) {
				textareaRef.current?.focus();
			} else {
				inputRef.current?.focus();
				inputRef.current?.select();
			}
		}
	}, [state, multiline]);

	async function handleCommit() {
		setState("saving");
		setErrorMsg(null);
		try {
			await onSave(draft);
			setState("idle");
		} catch (err: unknown) {
			const msg =
				err instanceof Error ? err.message : typeof err === "string" ? err : "Save failed";
			setState("error");
			setErrorMsg(msg);
		}
	}

	function handleCancel() {
		setDraft(value);
		setState("idle");
		setErrorMsg(null);
	}

	function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) {
		if (e.key === "Escape") {
			e.preventDefault();
			returnFocus.current = true;
			handleCancel();
			// Enter also confirms a word in an input method; that one is not a save.
		} else if (e.key === "Enter" && !e.nativeEvent.isComposing) {
			// For textarea, Shift+Enter inserts a newline; plain Enter commits
			if (!multiline || !e.shiftKey) {
				e.preventDefault();
				returnFocus.current = true;
				handleCommit();
			}
		}
	}

	function handleBlur() {
		// Blur always cancels (reverts to original value)
		if (state === "editing" || state === "error") {
			returnFocus.current = false;
			handleCancel();
		}
	}

	// Editing, saving, or error state: show input / textarea
	if (state !== "idle") {
		const sharedProps = {
			className: "ds-atom-inlineedit-input",
			value: draft,
			disabled: state === "saving",
			onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
				setDraft(e.target.value),
			onKeyDown: handleKeyDown,
			onBlur: handleBlur,
			"data-state": state,
			error: state === "error",
			// The raw prop, deliberately NOT the "Click to edit" default: that is a
			// nonsense name for a field you are already editing, and this input
			// previously had no name at all. Omitting ariaLabel leaves it exactly as
			// it was; supplying one fixes both states, as InlineEditField does.
			"aria-label": ariaLabel,
		};

		return (
			<span
				className={["ds-atom-inlineedit-wrap", className].filter(Boolean).join(" ")}
				style={style}
			>
				{multiline ? (
					<Textarea ref={textareaRef} {...sharedProps} rows={3} />
				) : (
					<TextInput ref={inputRef} {...sharedProps} type="text" />
				)}
				<FieldError message={state === "error" ? errorMsg : null} />
			</span>
		);
	}

	// Idle state - <span role="button"> is intentional: switching to a native <button> would
	// introduce block-level layout and cause a size shift when toggling between idle and editing
	// states. Keyboard and ARIA wiring is fully in place (tabIndex, onKeyDown, aria-disabled).
	return (
		// biome-ignore lint/a11y/useValidAriaProps: aria-description is ARIA 1.3, which this rule does not know yet
		<span
			ref={triggerRef}
			className={["ds-atom-inlineedit", className].filter(Boolean).join(" ")}
			data-state="idle"
			onClick={disabled ? undefined : () => setState("editing")}
			tabIndex={disabled ? -1 : 0}
			onKeyDown={(e) => {
				if (e.key === "Enter" || e.key === " ") {
					e.preventDefault();
					if (!disabled) setState("editing");
				}
			}}
			// biome-ignore lint/a11y/useSemanticElements: span role=button is required here to keep inline flow; a native <button> causes layout shift between idle/editing states
			role="button"
			aria-label={ariaLabel ?? "Click to edit"}
			// The label replaces the text for a screen reader, so the value is read as well.
			aria-description={value || placeholder}
			aria-disabled={disabled}
			style={style}
		>
			{value || (placeholder ? <span style={{ color: "var(--ink-4)" }}>{placeholder}</span> : null)}
		</span>
	);
}
