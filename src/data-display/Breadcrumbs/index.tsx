/**
 * Breadcrumbs (DS-69)
 *
 * API:
 * - items: BreadcrumbItem[] (label + optional href + onClick)
 * - maxVisible: number (default 4 - show first + trigger + last (maxVisible-2))
 * - ariaLabel: string (default "Breadcrumb")
 *
 * Implementation:
 * - <nav><ol> with aria-current="page" on last item per WAI-ARIA
 * - Truncation: middle items collapse into a DSDropdown trigger button
 * - ChevronRight separator from canonical /icons subpath
 */
import { type CSSProperties, forwardRef, useRef, useState } from "react";
import { DSDropdown } from "../../_internals/DSDropdown";
import { Link } from "../../foundation/Link";
import { ChevronRight, MoreHorizontal } from "../../icons";
export interface BreadcrumbItem {
	/** The text of the crumb. */
	label: string;
	/** Where the crumb goes. Leave it out for a crumb that is not a link. */
	href?: string;
	/**
	 * Called when the crumb is activated. With `href` it runs before the link is
	 * followed (call `preventDefault` to route yourself); without `href` the crumb
	 * is a button.
	 */
	onClick?: (e: React.MouseEvent) => void;
}

export interface BreadcrumbsProps {
	/** Ordered list of breadcrumb items; last item is marked as the current page. */
	items: BreadcrumbItem[];
	/** Maximum items shown before collapsing middle items into a "…" overflow menu.
	 * @default 4
	 */
	maxVisible?: number;
	/** Accessible label for the `<nav>` landmark.
	 * @default "Breadcrumb"
	 */
	ariaLabel?: string;
	/** Additional className applied to the root `<nav>` element. */
	className?: string;
	/** Inline styles applied to the root `<nav>` element. */
	style?: CSSProperties;
}

type VisibleEntry =
	| { kind: "item"; data: BreadcrumbItem; index: number }
	| { kind: "more"; data: BreadcrumbItem[] };

export const Breadcrumbs = forwardRef<HTMLElement, BreadcrumbsProps>(function Breadcrumbs(
	{ items, maxVisible = 4, ariaLabel = "Breadcrumb", className, style },
	ref,
) {
	const [overflowOpen, setOverflowOpen] = useState(false);
	const [activeIndex, setActiveIndex] = useState(0);
	const moreBtnRef = useRef<HTMLButtonElement | null>(null);

	// Truncate only when we have strictly more items than maxVisible AND maxVisible >= 3
	// (need at least: first + trigger + 1 tail item; below 3 is unsupported)
	const shouldTruncate = items.length > maxVisible && maxVisible >= 3;

	// Build the visible list:
	// - Normal: all items as-is
	// - Truncated: [first] [more-trigger w/ hidden items] [last (maxVisible-2) items]
	let visible: VisibleEntry[];
	if (!shouldTruncate) {
		visible = items.map((item, i) => ({ kind: "item" as const, data: item, index: i }));
	} else {
		const first = items[0]!;
		const tailCount = maxVisible - 2; // e.g. maxVisible=4 → 2 tail items
		const tailStart = items.length - tailCount;
		const hidden = items.slice(1, tailStart);
		const tail = items.slice(tailStart);
		visible = [
			{ kind: "item" as const, data: first, index: 0 },
			{ kind: "more" as const, data: hidden },
			...tail.map((item, i) => ({ kind: "item" as const, data: item, index: tailStart + i })),
		];
	}

	// Enter on a menu item activates the real link or button, so the keyboard and the
	// mouse take one path. The handler used to be called with an empty object in place
	// of the event, which threw on the first `e.preventDefault()`, and an href was
	// followed with a full page load, bypassing the consumer's router.
	const menuRef = useRef<HTMLUListElement>(null);
	const handleSelectHidden = (i: number) => {
		const control = menuRef.current?.querySelectorAll<HTMLElement>("a, button")[i];
		if (control) control.click();
		else setOverflowOpen(false);
	};

	const totalVisible = visible.length;

	return (
		<nav
			ref={ref}
			aria-label={ariaLabel}
			className={`ds-atom-breadcrumbs${className ? ` ${className}` : ""}`}
			style={style}
		>
			<ol className="ds-atom-breadcrumbs-list">
				{visible.map((entry, idx) => {
					const isLastVisible = idx === totalVisible - 1;

					if (entry.kind === "more") {
						const hidden = entry.data;
						return (
							<li key="__more__" className="ds-atom-breadcrumbs-li">
								<button
									ref={moreBtnRef}
									type="button"
									className="ds-atom-breadcrumbs-more"
									aria-label={`Show ${hidden.length} hidden breadcrumb${hidden.length === 1 ? "" : "s"}`}
									aria-expanded={overflowOpen}
									aria-haspopup="menu"
									onClick={() => {
										setActiveIndex(0);
										setOverflowOpen((o) => !o);
									}}
								>
									<MoreHorizontal size={14} aria-hidden />
								</button>
								{!isLastVisible && (
									<ChevronRight size={14} className="ds-atom-breadcrumbs-sep" aria-hidden />
								)}
								<DSDropdown
									anchorRef={moreBtnRef}
									open={overflowOpen}
									onOpenChange={setOverflowOpen}
									activeIndex={activeIndex}
									onActiveIndexChange={setActiveIndex}
									itemCount={hidden.length}
									onSelect={handleSelectHidden}
									typeAheadGetText={(i) => hidden[i]?.label ?? ""}
									matchAnchorWidth={false}
								>
									<ul ref={menuRef} role="menu" className="ds-atom-breadcrumbs-menu">
										{hidden.map((h, i) => (
											// A menu's children must be menuitems. The <li> is there
											// only for layout, so it is taken out of the tree, and the
											// link or button inside carries the role.
											<li
												// Index, not label: two crumbs can share a label.
												// biome-ignore lint/suspicious/noArrayIndexKey: the hidden crumbs are positional and never reorder
												key={i}
												role="presentation"
												className={`ds-atom-breadcrumbs-menuitem${i === activeIndex ? " is-active" : ""}`}
												onMouseEnter={() => setActiveIndex(i)}
											>
												{h.href ? (
													// Link's `quiet` variant, here and in the trail: muted, and
													// underlined only on hover. The default variant sets its
													// accent colour and underline inline, which outranked the
													// breadcrumb rules, so every crumb was an accent-coloured
													// underlined link and not the muted trail the sheet describes.
													<Link
														variant="quiet"
														role="menuitem"
														href={h.href}
														onClick={(e) => {
															h.onClick?.(e);
															setOverflowOpen(false);
														}}
													>
														{h.label}
													</Link>
												) : (
													<button
														type="button"
														role="menuitem"
														onClick={(e) => {
															h.onClick?.(e);
															setOverflowOpen(false);
														}}
													>
														{h.label}
													</button>
												)}
											</li>
										))}
									</ul>
								</DSDropdown>
							</li>
						);
					}

					// Regular breadcrumb item
					const item = entry.data;
					const isCurrent = entry.index === items.length - 1;

					return (
						<li key={entry.index} className="ds-atom-breadcrumbs-li">
							{item.href ? (
								<Link
									variant="quiet"
									href={item.href}
									onClick={item.onClick}
									aria-current={isCurrent ? "page" : undefined}
									className={isCurrent ? "ds-atom-breadcrumbs-current" : "ds-atom-breadcrumbs-link"}
								>
									{item.label}
								</Link>
							) : item.onClick && !isCurrent ? (
								// A crumb with a handler and no href is a button. It used to be a
								// plain span, so the handler was dropped and the crumb did nothing,
								// though the same item worked from the overflow menu.
								<Link
									as="button"
									variant="quiet"
									onClick={item.onClick}
									className="ds-atom-breadcrumbs-link"
								>
									{item.label}
								</Link>
							) : (
								<span
									aria-current={isCurrent ? "page" : undefined}
									className={isCurrent ? "ds-atom-breadcrumbs-current" : "ds-atom-breadcrumbs-text"}
								>
									{item.label}
								</span>
							)}
							{!isLastVisible && (
								<ChevronRight size={14} className="ds-atom-breadcrumbs-sep" aria-hidden />
							)}
						</li>
					);
				})}
			</ol>
		</nav>
	);
});
