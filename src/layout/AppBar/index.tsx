import { type CSSProperties, type ReactNode, forwardRef, useContext } from "react";
import { ShellSlotContext } from "../../_internals/shellSlot";
import { Button } from "../../inputs/Button";
import { TextInput } from "../../inputs/TextInput";
export type AppBarVariant = "minimal" | "withSearch" | "default" | "centered";

export interface AppBarProps {
	/** Visual variant. @default "default" */
	variant?: AppBarVariant;
	/** When true, applies frosted-glass background + shadow. Consumer drives via scroll listener. @default false */
	scrolled?: boolean;
	/** Custom logo content. If omitted, renders a default ink box with "DS" label. */
	logo?: ReactNode;
	/** Nav links slot (default + centered variants). */
	nav?: ReactNode;
	/** Right-side actions slot (avatar, notifications, etc.). */
	actions?: ReactNode;
	/** Callback fired when the search input value changes (withSearch variant). */
	onSearchChange?: (value: string) => void;
	/** Placeholder for the search input. @default "Search..." */
	searchPlaceholder?: string;
	className?: string;
	style?: CSSProperties;
}

const DefaultLogo = () => (
	<div style={{ display: "flex", alignItems: "center", gap: 8 }}>
		<div
			style={{
				width: 22,
				height: 22,
				flexShrink: 0,
				borderRadius: 6,
				// Fixed dark chip, not var(--ink): --ink is a theme-aware *text* token
				// that becomes #ededed in dark mode, so the amber mark on it dropped to
				// 1.83:1. A brand mark should not invert — pinning the chip keeps amber
				// at 8.1:1 in both themes.
				background: "#1c1c1a",
				display: "flex",
				alignItems: "center",
				justifyContent: "center",
				// var(--amber-vivid), not var(--amber). The chip above is PINNED, so its
				// foreground must not follow the mode either — and --amber does, under any
				// brand whose accent inverts. Monochrome's does: at the ink end it measures
				// 1.10 on this chip in light mode. --amber-vivid is the accent value that
				// is declared identically in both of a theme's blocks, which is the exact
				// property a pinned surface needs. It reads 5.26 in both monochrome modes,
				// and it is #f59e0b in the default brand in both modes — the same value
				// --amber resolved to here, so that brand renders byte-identically.
				// This is finding G3, closed at the component rather than by holding a
				// whole theme's accent inside a band that suited nothing else.
				color: "var(--amber-vivid)",
				fontFamily: "var(--display)",
				fontWeight: 800,
				fontSize: 13,
			}}
		>
			DS
		</div>
		<span
			style={{
				fontFamily: "var(--display)",
				fontWeight: 800,
				fontSize: 14,
				letterSpacing: "-0.02em",
			}}
		>
			Design System
		</span>
	</div>
);

/**
 * AppBar - DS-72
 *
 * Standalone sticky topbar primitive. Pass as the `topbar` slot to AppShell (DS-71).
 * Provides 4 variants: minimal, withSearch, default, centered.
 * Consumer-driven `scrolled` prop applies frosted-glass background + shadow transition.
 *
 * ## The bar's CHROME is styled, not inline — and that is what makes `minimal` real
 *
 * `background`, `backdrop-filter`, `border-bottom` and `box-shadow` used to be
 * built here, in JS, as a `scrolledStyles` object spread into the header's `style`
 * attribute. primitives.css declared all four as well, identically, plus the
 * scrolled state and a dark-mode scrolled override — and NONE OF THE STYLESHEET
 * EVER APPLIED, because an inline declaration outranks every rule at every
 * specificity. Two things followed from that, both measured in Chromium:
 *
 *   1. `variant="minimal"` painted the same chrome as `variant="default"` —
 *      `rgba(255, 255, 255, 0.55)` background and `blur(14px)`, byte for byte.
 *      The variant existed in the type union and in this file's branching, so it
 *      changed the bar's CONTENT, but there was no CSS keyed on
 *      `[data-variant="minimal"]` anywhere in the package (`grep -c` returned 0)
 *      and no inline branch for it either. A consumer selecting it saw the bar it
 *      already had, with no way to find out why.
 *   2. A scrolled bar in dark mode painted `rgba(255, 255, 255, 0.92)` — very
 *      nearly white. `.dark .ds-atom-appbar[data-scrolled="true"]` has declared
 *      `rgba(28, 25, 23, 0.92)` for exactly this case all along, and was dead.
 *
 * The values in primitives.css are the same values this file used to inline, so
 * moving them paints no differently at rest or scrolled in light mode. What moves
 * is what was already broken: dark + scrolled, and `minimal`.
 *
 * `minimal` is now `[data-variant="minimal"][data-scrolled="false"]` — no
 * background, no backdrop-filter. Scoped to the un-scrolled state ON PURPOSE:
 * `scrolled` is the consumer's signal that the bar has content behind it, and a
 * minimal bar that stayed transparent through that would be a bar you cannot find.
 * Written as (0,3,0) rather than a (0,2,0) that ties with
 * `[data-scrolled="true"]` and is settled by file order.
 *
 * The transparent 1px bottom border STAYS on a minimal bar. It paints nothing, and
 * it is one of the three terms in --ds-appbar-h (32 + 2x12 + 1 = 57); dropping it
 * would silently make every minimal bar a pixel shorter than the property says.
 *
 * ## The bar's layout groups are styled, not inline (D-21)
 *
 * The logo+nav lead, the nav group inside it and the actions group are rendered
 * by AppBar, not passed in — so a consumer has no element to select and no prop
 * to reach them with. They used to carry `display`, `align-items` and `gap` as
 * INLINE styles, which no consumer stylesheet can beat at any specificity, and
 * a site built on this bar consequently overflowed a 344px viewport by 14px on
 * every route with no lever short of `!important` reaching into the component's
 * internals. They now carry `.ds-atom-appbar-lead`, `.ds-atom-appbar-nav` and
 * `.ds-atom-appbar-actions`, styled from primitives.css, and the stylesheet
 * tightens both gaps below 380px. Override either from your own sheet:
 *
 * ```css
 * .ds-atom-appbar-nav { gap: 8px; }
 * ```
 *
 * ## Reading the bar's height: `--ds-appbar-h`
 *
 * A full-viewport section placed under the bar has to subtract the bar's height,
 * and before this property existed there was no way to ask for that number. The
 * consumer that produced the finding wrote `--hm-nav: 87px` — a devtools
 * measurement pasted into a page stylesheet, correct on the day and silently
 * wrong after any change to the bar's padding, type or logo.
 *
 * ```css
 * .landing {
 *   min-height: calc(100svh - var(--ds-appbar-h));
 * }
 * ```
 *
 * A bare `100svh` there is not "close enough": it pushes the section's bottom
 * edge below the fold by exactly the height of the bar above it.
 *
 * The property is declared on `:root` in primitives.css — not inline on the
 * element, and no longer on `.ds-atom-appbar` either.
 *
 * Not inline, because an inline custom property is fixed at construction and no
 * media query can drive it; the coarse-pointer block re-declares this one when
 * the 44px touch floor grows the bar.
 *
 * Not on `.ds-atom-appbar`, because custom properties inherit to DESCENDANTS and
 * not to siblings — and the recipe above is for a section placed UNDER the bar,
 * which is a sibling. Declared on the bar, `var(--ds-appbar-h)` resolved to
 * nothing at the one call site the property exists for, and the `calc()` fell
 * back to `auto`. That was measured on a real consumer, on every route, twice.
 *
 * A consumer overriding it should do so at a scope their own sibling can also
 * reach: `:root { --ds-appbar-h: 64px }`, not `.my-bar { … }`.
 *
 * ### What it promises, and what it does not
 *
 * `--ds-appbar-h` is the bar's **floor**, applied as `min-height`, so the bar
 * paints exactly this value whenever every slot child is 32px or shorter — 32px
 * being the height of the system's own md controls, which is what the value is
 * derived from (32 + 2x12 padding + the 1px border = 57). Two compositions taller
 * than that are handled because the stylesheet can detect them: the `withSearch`
 * variant's own 36px input (61px), and the coarse-pointer anchor floor (69px).
 *
 * It cannot be an oracle. The three slots take arbitrary `ReactNode`s, so the
 * rendered height is content-determined and CSS custom properties are inputs to
 * layout rather than readings of it. Put something taller than 32px in a slot, or
 * squeeze the row until it wraps, and the bar will be taller than the property
 * says. If you need the guarantee, constrain your slot content — or set
 * `--ds-appbar-h` yourself and let the bar follow it.
 */
export const AppBar = forwardRef<HTMLElement, AppBarProps>(
	(
		{
			variant = "default",
			scrolled = false,
			logo,
			nav,
			actions,
			onSearchChange,
			searchPlaceholder = "Search...",
			className,
			style,
		},
		ref,
	) => {
		const role = useContext(ShellSlotContext) ? "none" : undefined;
		const logoNode = logo ?? <DefaultLogo />;

		if (variant === "minimal") {
			return (
				<header
					ref={ref}
					role={role}
					className={`ds-atom-appbar${className ? ` ${className}` : ""}`}
					data-variant="minimal"
					data-scrolled={String(scrolled)}
					style={style}
				>
					{logoNode}
					{actions ?? <Button size="sm">Sign in</Button>}
				</header>
			);
		}

		if (variant === "centered") {
			return (
				<header
					ref={ref}
					role={role}
					className={`ds-atom-appbar${className ? ` ${className}` : ""}`}
					data-variant="centered"
					data-scrolled={String(scrolled)}
					style={style}
				>
					<div className="ds-atom-appbar-lead">{logoNode}</div>
					{(nav || actions) && (
						<div className="ds-atom-appbar-actions">
							{nav && <div className="ds-atom-appbar-nav">{nav}</div>}
							{actions}
						</div>
					)}
				</header>
			);
		}

		if (variant === "withSearch") {
			return (
				<header
					ref={ref}
					role={role}
					className={`ds-atom-appbar${className ? ` ${className}` : ""}`}
					data-variant="withSearch"
					data-scrolled={String(scrolled)}
					style={style}
				>
					<div className="ds-atom-appbar-lead">
						{logoNode}
						<TextInput
							type="search"
							className="ds-atom-appbar-search"
							placeholder={searchPlaceholder}
							aria-label={searchPlaceholder}
							onChange={(e) => onSearchChange?.(e.target.value)}
						/>
					</div>
					{actions && <div className="ds-atom-appbar-actions">{actions}</div>}
				</header>
			);
		}

		// default variant - nav links + right actions
		return (
			<header
				ref={ref}
				role={role}
				className={`ds-atom-appbar${className ? ` ${className}` : ""}`}
				data-variant="default"
				data-scrolled={String(scrolled)}
				style={style}
			>
				<div className="ds-atom-appbar-lead">
					{logoNode}
					{nav && <div className="ds-atom-appbar-nav">{nav}</div>}
				</div>
				{actions && <div className="ds-atom-appbar-actions">{actions}</div>}
			</header>
		);
	},
);

AppBar.displayName = "AppBar";
