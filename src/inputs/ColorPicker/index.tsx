import {
	type CSSProperties,
	type ChangeEvent,
	type KeyboardEvent as ReactKeyboardEvent,
	type PointerEvent as ReactPointerEvent,
	type Ref,
	useEffect,
	useId,
	useRef,
	useState,
} from "react";
import { TextInput } from "../TextInput";
import { hexToHsv, hsvToHex } from "./colorUtils";
import { isPartialHex, normalizeHex } from "./normalizeHex";

const PRESETS_DEFAULT = [
	"#f59e0b",
	"#ef4444",
	"#3b82f6",
	"#8b5cf6",
	"#22c55e",
	"#ec4899",
	"#06b6d4",
	"#f97316",
	"#14b8a6",
	"#6366f1",
];

const TONAL_STRIPS: { label: string; colors: string[] }[] = [
	{
		label: "Amber",
		colors: [
			"#fef3c7",
			"#fde68a",
			"#fcd34d",
			"#fbbf24",
			"#f59e0b",
			"#d97706",
			"#b45309",
			"#92400e",
		],
	},
	{
		label: "Blue",
		colors: [
			"#dbeafe",
			"#bfdbfe",
			"#93c5fd",
			"#60a5fa",
			"#3b82f6",
			"#2563eb",
			"#1d4ed8",
			"#1e40af",
		],
	},
	{
		label: "Neutral",
		colors: [
			"#f5f3f0",
			"#ece8e3",
			"#e7e2dc",
			"#d6d3d1",
			"#a8a29e",
			"#6b6560",
			"#44403c",
			"#292524",
		],
	},
];

/** Clamp a number into the inclusive [min, max] range. */
function clamp(n: number, min: number, max: number): number {
	return Math.max(min, Math.min(max, n));
}

/**
 * Compose a 6-digit hex with an opacity (0–100) into the emitted color string.
 * Opaque (100%) stays 6-digit hex to preserve the existing onChange contract for the
 * common case; anything less appends a 2-digit alpha channel (8-digit hex) so the
 * announced opacity is truthful and not silently dropped.
 */
const FALLBACK_COLOR = "#f59e0b";

/** Diameter of the hue and opacity thumbs, in px. */
const BAR_THUMB = 14;

/** Where a bar thumb's centre sits for a 0–1 position: inside the track at both ends. */
function barThumbLeft(fraction: number): string {
	const pct = clamp(fraction, 0, 1) * 100;
	return `calc(${pct}% + ${(BAR_THUMB / 2 - (pct * BAR_THUMB) / 100).toFixed(2)}px)`;
}

/** Columns for the preset grid: one even row up to eight, two even rows beyond. */
function presetColumns(count: number): number {
	if (count <= 8) return Math.max(count, 1);
	return Math.min(8, Math.ceil(count / 2));
}

/** Opacity (0-100) carried by an 8-digit hex, or null when the colour has no alpha. */
function opacityOf(hex: string): number | null {
	const digits = hex.trim().replace(/^#/, "");
	if (!/^[0-9a-f]{8}$/i.test(digits)) return null;
	return Math.round((Number.parseInt(digits.slice(6), 16) / 255) * 100);
}

function withAlpha(hex: string, opacity: number): string {
	if (opacity >= 100) return hex;
	const alpha = clamp(Math.round((opacity / 100) * 255), 0, 255)
		.toString(16)
		.padStart(2, "0");
	return `${hex}${alpha}`;
}

export interface ColorPickerProps {
	/** Controlled hex value, e.g. '#f59e0b'. Optional — uncontrolled if absent. */
	value?: string;
	/** Called with new hex string when color changes via any sub-control. */
	onChange?: (hex: string) => void;
	/** Initial hex when uncontrolled. @default '#f59e0b' */
	defaultValue?: string;
	/** Custom preset swatches. @default the 10-color amber-led palette */
	presets?: string[];
	/** Additional className applied to the root wrapper. */
	className?: string;
	/** Inline styles applied to the root wrapper. */
	style?: CSSProperties;
	/** Ref to the ColorPicker root element. */
	ref?: Ref<HTMLDivElement>;
}

export function ColorPicker({
	value,
	onChange,
	defaultValue = "#f59e0b",
	presets = PRESETS_DEFAULT,
	className,
	style,
	ref,
}: ColorPickerProps) {
	// Everything inside works on an opaque 6-digit hex; alpha is added only when
	// emitting. `value` may arrive as shorthand ("#f00") or with alpha ("#ff0000cc").
	const initial = normalizeHex(value ?? defaultValue) ?? FALLBACK_COLOR;
	// The HEX and ALPHA captions were bare <label> elements with no `htmlFor`, so
	// neither focused its field on click; the accessible names came from duplicate
	// aria-labels. Associating them makes the visible caption the name.
	const fieldIdBase = useId();
	const hexInputId = `${fieldIdBase}-hex`;
	const alphaInputId = `${fieldIdBase}-alpha`;
	// Controlled mode derives the colour straight from `value` rather than copying
	// it into local state. The copy meant a parent that *rejected* or clamped a
	// change — handing back the same `value` it already had — produced no state
	// change, so no sync ran, and the canvas kept displaying the rejected colour
	// indefinitely. Deriving makes divergence unrepresentable.
	const isControlled = value !== undefined;
	const [uncontrolledColor, setUncontrolledColor] = useState<string>(initial);
	// The base colour, never the raw `value`. Appending alpha to a `value` that already
	// carried alpha grew the string on every opacity change: #ff0000fc, then #ff0000fcfa.
	const color = isControlled ? (normalizeHex(value) ?? uncontrolledColor) : uncontrolledColor;
	const setColor = (next: string) => {
		if (!isControlled) setUncontrolledColor(next);
	};
	// The hex field must stay local: it holds exactly what the user has typed, so
	// a half-finished "#ff" is not clobbered mid-keystroke.
	const [hex, setHex] = useState<string>(initial);
	const [hue, setHue] = useState<number>(() => hexToHsv(initial)[0]);
	const [opacity, setOpacity] = useState<number>(() => opacityOf(value ?? defaultValue) ?? 100);

	// Active pointer-drag teardown. Stored in a ref so an unmount mid-drag can
	// always remove the document-level listeners (avoids the leak from removing
	// them only in the pointerup handler).
	const dragCleanupRef = useRef<(() => void) | null>(null);
	useEffect(() => {
		return () => {
			dragCleanupRef.current?.();
		};
	}, []);

	// Mirror an *externally* supplied colour into the hex field. Deliberately keyed
	// on `value` and not on the derived `color`: keying it on `color` makes the
	// field rewrite itself mid-keystroke, because typing the valid shorthand `#00f`
	// commits `#0000ff` and the sync would immediately replace what is being typed,
	// moving the caret and making `#00ff00` impossible to finish.
	//
	// Hue is deliberately not reset here: it would snap the canvas cursor away from
	// where the user is dragging.
	//
	// A `value` that is just the parent echoing what the field already says is not an
	// external change, so the text is left alone. Without that guard a controlled
	// parent rewrote "#00f" to "#0000ff" under the caret and "#00ff00" could not be typed.
	useEffect(() => {
		if (value === undefined) return;
		const incoming = normalizeHex(value);
		if (!incoming) return;
		setHex((typed) => (normalizeHex(typed) === incoming ? typed : incoming));
		const incomingOpacity = opacityOf(value);
		if (incomingOpacity !== null) setOpacity(incomingOpacity);
	}, [value]);

	/**
	 * Commit a new base (6-digit) hex: update internal display state and notify the
	 * consumer. Alpha is composed at this boundary so opacity is never silently
	 * dropped, while opaque colors keep the original 6-digit contract.
	 */
	function emit(next: string, nextOpacity: number = opacity) {
		setColor(next);
		setHex(next);
		onChange?.(withAlpha(next, nextOpacity));
	}

	/** Set opacity and re-emit the current color so the alpha change reaches onChange. */
	function emitOpacity(nextOpacity: number) {
		const clamped = clamp(Math.round(nextOpacity), 0, 100);
		setOpacity(clamped);
		onChange?.(withAlpha(color, clamped));
	}

	function startDrag(
		target: "canvas" | "hue" | "opacity",
		el: HTMLDivElement,
		initialEvent: ReactPointerEvent<HTMLDivElement>,
	) {
		try {
			el.setPointerCapture(initialEvent.pointerId);
		} catch {
			// jsdom and some older browsers may throw; safe to ignore.
		}
		const rect = el.getBoundingClientRect();

		// The hue and opacity thumbs travel between the track's ends minus half their
		// own 14px, so they never overhang it; the pointer is mapped onto that same span.
		const inset = target === "canvas" ? 0 : BAR_THUMB / 2;

		function update(e: PointerEvent | ReactPointerEvent<HTMLDivElement>) {
			const x = Math.max(
				0,
				Math.min(1, (e.clientX - rect.left - inset) / Math.max(rect.width - inset * 2, 1)),
			);
			const y = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
			if (target === "canvas") {
				const newHex = hsvToHex(hue, x, 1 - y);
				emit(newHex);
			} else if (target === "hue") {
				const newHue = x * 360;
				setHue(newHue);
				const [, s, v] = hexToHsv(color);
				emit(hsvToHex(newHue, s || 1, v || 1));
			} else {
				emitOpacity(x * 100);
			}
		}

		update(initialEvent);

		function onMove(e: PointerEvent) {
			update(e);
		}
		function teardown() {
			document.removeEventListener("pointermove", onMove);
			document.removeEventListener("pointerup", onUp);
			dragCleanupRef.current = null;
		}
		function onUp() {
			teardown();
		}
		document.addEventListener("pointermove", onMove);
		document.addEventListener("pointerup", onUp);
		dragCleanupRef.current = teardown;
	}

	function handleHexChange(e: ChangeEvent<HTMLInputElement>) {
		const next = e.target.value;
		setHex(next);
		// Normalised, not validated: the old check demanded `#rrggbb` exactly, so
		// pasting `ff0000` or typing the shorthand `#f00` silently did nothing —
		// no swatch move, no onChange, no error. See ./normalizeHex.ts.
		const parsed = normalizeHex(next);
		if (!parsed) return;
		setColor(parsed);
		setHue(hexToHsv(parsed)[0]);
		onChange?.(withAlpha(parsed, opacity));
	}

	/**
	 * Keyboard interaction for the slider surfaces (WCAG 2.1.1). Mirrors pointer drag:
	 * Arrow = ±step, Shift+Arrow / PageUp / PageDown = ±bigStep, Home / End = min / max.
	 * Up/Right increase, Down/Left decrease.
	 */
	function handleSliderKey(
		target: "canvas" | "hue" | "opacity",
		e: ReactKeyboardEvent<HTMLDivElement>,
	) {
		const big = e.shiftKey || e.key === "PageUp" || e.key === "PageDown";
		let dir = 0;
		switch (e.key) {
			case "ArrowRight":
			case "ArrowUp":
			case "PageUp":
				dir = 1;
				break;
			case "ArrowLeft":
			case "ArrowDown":
			case "PageDown":
				dir = -1;
				break;
			case "Home":
				dir = -2; // sentinel: jump to min
				break;
			case "End":
				dir = 2; // sentinel: jump to max
				break;
			default:
				return; // ignore keys we don't handle (e.g. Tab)
		}
		e.preventDefault();

		if (target === "hue") {
			let next: number;
			if (dir === -2) next = 0;
			else if (dir === 2) next = 360;
			else next = clamp(hue + dir * (big ? 10 : 1), 0, 360);
			setHue(next);
			const [, s, v] = hexToHsv(color);
			emit(hsvToHex(next, s || 1, v || 1));
			return;
		}

		if (target === "opacity") {
			let next: number;
			if (dir === -2) next = 0;
			else if (dir === 2) next = 100;
			else next = clamp(opacity + dir * (big ? 10 : 1), 0, 100);
			emitOpacity(next);
			return;
		}

		// canvas: Up/Down adjust brightness (value), Left/Right adjust saturation.
		const [, s, v] = hexToHsv(color);
		const step = (big ? 10 : 1) / 100;
		let nextS = s;
		let nextV = v;
		switch (e.key) {
			case "ArrowRight":
				nextS = clamp(s + step, 0, 1);
				break;
			case "ArrowLeft":
				nextS = clamp(s - step, 0, 1);
				break;
			case "ArrowUp":
			case "PageUp":
				nextV = clamp(v + step, 0, 1);
				break;
			case "ArrowDown":
			case "PageDown":
				nextV = clamp(v - step, 0, 1);
				break;
			case "Home":
				nextS = 0;
				nextV = 0;
				break;
			case "End":
				nextS = 1;
				nextV = 1;
				break;
		}
		emit(hsvToHex(hue, nextS, nextV));
	}

	const [, sat, val] = hexToHsv(color);

	const labelStyle: CSSProperties = {
		fontFamily: "var(--mono)",
		fontSize: 9,
		color: "var(--ink-4)",
		marginBottom: 4,
		fontWeight: 700,
	};

	return (
		<div
			className={["ds-atom-colorpicker", className].filter(Boolean).join(" ")}
			ref={ref}
			style={{ width: 260, padding: 16, borderRadius: 14, ...style }}
		>
			{/* Gradient canvas */}
			<div
				role="slider"
				aria-label="Saturation and brightness"
				aria-valuenow={Math.round(sat * 100)}
				aria-valuemin={0}
				aria-valuemax={100}
				// Two values in one control, so the spoken text states both.
				aria-valuetext={`Saturation ${Math.round(sat * 100)}%, brightness ${Math.round(val * 100)}%`}
				tabIndex={0}
				className="ds-atom-colorpicker-canvas"
				onPointerDown={(e) => startDrag("canvas", e.currentTarget, e)}
				onKeyDown={(e) => handleSliderKey("canvas", e)}
				style={{
					width: "100%",
					height: 150,
					borderRadius: 10,
					marginBottom: 12,
					position: "relative",
					cursor: "crosshair",
					background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, ${hsvToHex(hue, 1, 1)})`,
				}}
			>
				<div
					className="ds-atom-colorpicker-thumb"
					style={{
						left: `${sat * 100}%`,
						top: `${(1 - val) * 100}%`,
						width: 16,
						height: 16,
						borderRadius: "50%",
						border: "2.5px solid #fff",
						boxShadow: "0 1px 4px rgba(0,0,0,.35)",
					}}
				/>
			</div>

			{/* Hue bar */}
			<div style={labelStyle}>HUE</div>
			<div
				role="slider"
				aria-label="Hue"
				aria-valuenow={Math.round(hue)}
				aria-valuemin={0}
				aria-valuemax={360}
				aria-valuetext={`${Math.round(hue)} degrees`}
				tabIndex={0}
				className="ds-atom-colorpicker-huebar"
				onPointerDown={(e) => startDrag("hue", e.currentTarget, e)}
				onKeyDown={(e) => handleSliderKey("hue", e)}
				style={{
					width: "100%",
					height: 12,
					borderRadius: 6,
					marginBottom: 12,
					background: "linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)",
					position: "relative",
					cursor: "pointer",
				}}
			>
				<div
					className="ds-atom-colorpicker-thumb"
					style={{
						left: barThumbLeft(hue / 360),
						top: "50%",
						width: BAR_THUMB,
						height: BAR_THUMB,
						boxSizing: "border-box",
						borderRadius: "50%",
						border: "2px solid #fff",
						boxShadow: "0 1px 3px rgba(0,0,0,.3)",
						background: hsvToHex(hue, 1, 1),
					}}
				/>
			</div>

			{/* Opacity bar */}
			<div style={labelStyle}>OPACITY</div>
			<div
				role="slider"
				aria-label="Opacity"
				aria-valuenow={opacity}
				aria-valuemin={0}
				aria-valuemax={100}
				aria-valuetext={`${opacity}%`}
				tabIndex={0}
				className="ds-atom-colorpicker-opacitybar"
				onPointerDown={(e) => startDrag("opacity", e.currentTarget, e)}
				onKeyDown={(e) => handleSliderKey("opacity", e)}
				style={{
					width: "100%",
					height: 12,
					borderRadius: 6,
					marginBottom: 14,
					background: `linear-gradient(to right, transparent, ${color}), repeating-conic-gradient(#ccc 0% 25%, #fff 0% 50%) 50%/8px 8px`,
					position: "relative",
					cursor: "pointer",
				}}
			>
				<div
					className="ds-atom-colorpicker-thumb"
					style={{
						left: barThumbLeft(opacity / 100),
						top: "50%",
						width: BAR_THUMB,
						height: BAR_THUMB,
						boxSizing: "border-box",
						borderRadius: "50%",
						border: "2px solid #fff",
						boxShadow: "0 1px 3px rgba(0,0,0,.3)",
						background: color,
					}}
				/>
			</div>

			{/* Hex + alpha row */}
			<div
				style={{
					display: "flex",
					gap: 8,
					// The HEX and ALPHA fields carry a label above the input, so each is
					// taller than the input itself. Centring made the swatch centre on the
					// whole label+input column, leaving it floating ~7px above the inputs
					// it sits beside. Aligning to the end puts every control on the same
					// baseline, with the labels above.
					alignItems: "flex-end",
					marginBottom: 14,
				}}
			>
				<div
					// The swatch is the only element that paints the committed colour on
					// its own; everything else blends it with hue or alpha gradients.
					// Named consistently with the -hex and -alpha hooks below.
					data-testid="colorpicker-swatch"
					style={{
						// Matched to the .ds-atom-colorpicker-hex height so the swatch and
						// the fields form one clean row rather than three different sizes.
						width: 30,
						height: 30,
						// Without this the 1px border adds to the box and the swatch stands
						// 2px taller than the fields beside it.
						boxSizing: "border-box",
						borderRadius: 8,
						background: color,
						// --wire: the swatch's fill is the *content*, so a pale colour
						// leaves the rim as the only boundary. Rule C-3, load-bearing.
						border: "1px solid var(--wire)",
						flexShrink: 0,
						boxShadow: "0 1px 4px rgba(0,0,0,.08)",
					}}
				/>
				<div style={{ flex: 1 }}>
					<label
						htmlFor={hexInputId}
						style={{
							fontFamily: "var(--mono)",
							fontSize: 9,
							color: "var(--ink-4)",
							fontWeight: 700,
							display: "block",
							marginBottom: 2,
						}}
					>
						HEX
					</label>
					<TextInput
						id={hexInputId}
						className="ds-atom-colorpicker-hex"
						value={hex}
						onChange={handleHexChange}
						error={hex.trim() !== "" && !normalizeHex(hex) && !isPartialHex(hex)}
						spellCheck={false}
						autoComplete="off"
						data-testid="colorpicker-hex"
					/>
				</div>
				<div style={{ width: 56 }}>
					<label
						htmlFor={alphaInputId}
						style={{
							fontFamily: "var(--mono)",
							fontSize: 9,
							color: "var(--ink-4)",
							fontWeight: 700,
							display: "block",
							marginBottom: 2,
						}}
					>
						ALPHA
					</label>
					<TextInput
						id={alphaInputId}
						className="ds-atom-colorpicker-alpha"
						value={`${opacity}%`}
						readOnly
						data-testid="colorpicker-alpha"
					/>
				</div>
			</div>

			{/* Preset swatches */}
			<div style={{ ...labelStyle, marginBottom: 6 }}>PRESETS</div>
			<div
				style={{
					// A grid of even rows. As a wrapping flex row the ten default presets
					// broke nine and one, leaving a single swatch alone on the second line.
					display: "grid",
					gridTemplateColumns: `repeat(${presetColumns(presets.length)}, 1fr)`,
					gap: 6,
					marginBottom: 14,
				}}
			>
				{presets.map((c) => (
					<button
						key={c}
						type="button"
						className="ds-atom-colorpicker-swatch"
						aria-label={`Color ${c}`}
						aria-pressed={color === normalizeHex(c)}
						onClick={() => {
							const preset = normalizeHex(c) ?? c;
							emit(preset);
							setHue(hexToHsv(preset)[0]);
						}}
						style={{
							height: 24,
							borderRadius: 6,
							background: c,
							// Unselected preset: same reasoning as the preview swatch above —
							// a white or cream preset would otherwise vanish into the panel.
							// Compared normalised, as aria-pressed is: a preset written "#F59E0B"
							// or "#f00" was pressed for assistive tech and never looked it.
							border:
								color === normalizeHex(c) ? "2.5px solid var(--ink)" : "1px solid var(--wire)",
						}}
					/>
				))}
			</div>

			{/* Tonal strips */}
			{TONAL_STRIPS.map((strip) => (
				<div key={strip.label} style={{ marginBottom: 8 }}>
					<div style={labelStyle}>{strip.label.toUpperCase()}</div>
					<div
						style={{
							display: "flex",
							gap: 2,
							borderRadius: 4,
							overflow: "hidden",
						}}
					>
						{strip.colors.map((c) => (
							<button
								key={c}
								type="button"
								className="ds-atom-colorpicker-cell"
								aria-label={`${strip.label} ${c}`}
								aria-pressed={color === c}
								onClick={() => {
									emit(c);
									setHue(hexToHsv(c)[0]);
								}}
								// 24px tall: a pointer target of the minimum size (WCAG 2.5.8).
								style={{ flex: 1, height: 24, background: c }}
							/>
						))}
					</div>
				</div>
			))}
		</div>
	);
}
