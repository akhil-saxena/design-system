/**
 * # Usage Audit - InfiniteList (DS-67)
 *
 * Consumers (post v0.6):
 * - Job listings, search results, message threads - any paginated feed
 * - NOT a virtualization wrapper - bring TanStack Virtual if needed
 *
 * API:
 * - items: T[] (consumer-managed; we don't slice or paginate internally)
 * - renderItem: (item, i) => ReactNode
 * - hasMore: boolean (consumer says "fetch more available")
 * - loading: boolean (consumer says "fetch in flight")
 * - onLoadMore: () => void (fires when sentinel intersects viewport)
 * - rootMargin: string (default "200px" - pre-fetch margin)
 * - loadingSlot, endSlot: optional consumer overrides
 *
 * Implementation:
 * - IntersectionObserver on a sentinel div at list bottom
 * - Observer only created when hasMore && !loading
 * - React 19 strict-mode safe - disconnect on cleanup
 *
 * Virtualization: NOT included. Consumer brings TanStack Virtual or similar.
 */
import { type CSSProperties, type ReactNode, forwardRef, useEffect, useRef } from "react";
import { Skeleton } from "../../feedback/Skeleton";
export interface InfiniteListProps<T = unknown> {
	/** Consumer-managed array of items; InfiniteList never slices or paginates internally. */
	items: T[];
	/** Render function called for each item; returns the list-item content. */
	renderItem: (item: T, index: number) => ReactNode;
	/** Whether more items are available to load; controls sentinel and end-slot visibility. */
	hasMore: boolean;
	/** Whether a fetch is currently in flight; pauses the IntersectionObserver while true. */
	loading: boolean;
	/** Called when the sentinel element enters the viewport; consumer triggers the next page fetch. */
	onLoadMore: () => void;
	/**
	 * Content for the loading row, replacing the default three skeleton lines. Rendered *inside* an `<li>` the component
	 * provides — pass content, not a list item.
	 */
	loadingSlot?: ReactNode;
	/**
	 * Content for the end-of-list row, replacing the default "End of list" text.
	 * Rendered *inside* an `<li>` the component provides.
	 */
	endSlot?: ReactNode;
	/** How far before the end of the list to ask for more, measured from the nearest
	 * scrolling ancestor, or from the viewport when the page itself scrolls.
	 * @default "200px"
	 */
	rootMargin?: string;
	/** Additional className applied to the root `<ul>` element. */
	className?: string;
	/** Inline styles applied to the root `<ul>` element. */
	style?: CSSProperties;
	/** Accessible label for the list region.
	 * @default "List"
	 */
	ariaLabel?: string;
}

function buildClassName(base: string, extra?: string): string {
	return extra ? `${base} ${extra}` : base;
}

/** The element that scrolls `el`, or null when that is the page. */
function scrollParent(el: HTMLElement): HTMLElement | null {
	for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
		if (/auto|scroll|overlay/.test(getComputedStyle(p).overflowY)) return p;
	}
	return null;
}

function InfiniteListInner<T>(
	{
		items,
		renderItem,
		hasMore,
		loading,
		onLoadMore,
		loadingSlot,
		endSlot,
		rootMargin = "200px",
		className,
		style,
		ariaLabel = "List",
	}: InfiniteListProps<T>,
	ref: React.Ref<HTMLUListElement>,
) {
	const sentinelRef = useRef<HTMLLIElement | null>(null);

	// Read through a ref, so an inline callback does not rebuild the observer on every
	// render. A new observer reports straight away, which asked for the same page again.
	const onLoadMoreRef = useRef(onLoadMore);
	useEffect(() => {
		onLoadMoreRef.current = onLoadMore;
	});

	// `items.length` is a dependency on purpose: when a page arrives and the end is
	// still in view, the new observer reports again and the next page is requested.
	// biome-ignore lint/correctness/useExhaustiveDependencies: see above
	useEffect(() => {
		const sentinel = sentinelRef.current;
		if (!sentinel) return;
		if (!hasMore || loading) return;

		const io = new IntersectionObserver(
			(entries) => {
				if (entries[0]?.isIntersecting) {
					onLoadMoreRef.current();
				}
			},
			// Without `root`, a panel that scrolls clips the margin and it does nothing.
			{ root: scrollParent(sentinel), rootMargin },
		);
		io.observe(sentinel);
		return () => io.disconnect();
	}, [hasMore, loading, items.length, rootMargin]);

	return (
		<ul
			ref={ref}
			aria-label={ariaLabel}
			className={buildClassName("ds-atom-infinitelist", className)}
			style={style}
		>
			{items.map((item, i) => (
				// biome-ignore lint/suspicious/noArrayIndexKey: consumer items lack stable keys; index is idiomatic for paginated feeds
				<li key={i} className="ds-atom-infinitelist-item">
					{renderItem(item, i)}
				</li>
			))}

			{/* Slot content is wrapped in <li> by the component, not by the consumer.
			    A <ul> may only contain <li> (plus <script>/<template>), and both slots
			    are consumer-supplied — so a plain <div> slot, which is the natural
			    thing to pass, produced invalid list markup (axe: `list`). Owning the
			    wrapper here makes the API correct by construction. */}
			{loading && (
				<li aria-hidden="true" className="ds-atom-infinitelist-loading">
					{loadingSlot ?? (
						<>
							<Skeleton shape="text" />
							<Skeleton shape="text" />
							<Skeleton shape="text" />
						</>
					)}
				</li>
			)}
			{hasMore && (
				<li ref={sentinelRef} aria-hidden="true" className="ds-atom-infinitelist-sentinel" />
			)}

			{!hasMore && !loading && (
				<li className="ds-atom-infinitelist-end" aria-live="polite">
					{endSlot ?? "End of list"}
				</li>
			)}
		</ul>
	);
}

export const InfiniteList = forwardRef(InfiniteListInner) as <T>(
	props: InfiniteListProps<T> & { ref?: React.Ref<HTMLUListElement> },
) => ReturnType<typeof InfiniteListInner>;

// forwardRef inherits the *render function's* name, which here is the internal
// one — so React DevTools showed "InfiniteListInner" instead of the name the
// consumer actually wrote.
(InfiniteList as { displayName?: string }).displayName = "InfiniteList";
