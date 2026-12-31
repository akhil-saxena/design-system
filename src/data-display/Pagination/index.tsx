import { type CSSProperties, forwardRef, useRef } from "react";
import { ChevronLeft, ChevronRight } from "../../icons";
import { IconButton } from "../../inputs/IconButton";

export interface PaginationProps {
	/** Total number of pages. */
	totalPages: number;
	/** Currently active page (1-based). */
	currentPage: number;
	/** Called when user navigates to a different page. */
	onPageChange: (page: number) => void;
	/** Display variant. "full" shows numbered page buttons; "compact" shows "N / M" only.
	 * @default "full"
	 */
	variant?: "full" | "compact";
	/** Accessible label for the nav landmark.
	 * @default "Pagination"
	 */
	ariaLabel?: string;
	/** Additional className applied to the root `<nav>` element. */
	className?: string;
	/** Inline styles applied to the root `<nav>` element. */
	style?: CSSProperties;
}

function getPageRange(current: number, total: number): (number | "…")[] {
	if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
	// An ellipsis stands for two pages or more. Where it would hide a single page, that
	// page is shown instead: it takes the same room.
	const from = current <= 4 ? 2 : current - 1;
	const to = current >= total - 3 ? total - 1 : current + 1;
	const items: (number | "…")[] = [1];
	if (from > 2) items.push("…");
	for (let p = from; p <= to; p++) items.push(p);
	if (to < total - 1) items.push("…");
	items.push(total);
	return items;
}

export const Pagination = forwardRef<HTMLElement, PaginationProps>(function Pagination(
	{
		totalPages,
		currentPage,
		onPageChange,
		variant = "full",
		ariaLabel = "Pagination",
		className,
		style,
	},
	ref,
) {
	const listRef = useRef<HTMLOListElement>(null);

	function handleListKeyDown(e: React.KeyboardEvent<HTMLOListElement>) {
		if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
		const buttons = Array.from(
			listRef.current?.querySelectorAll<HTMLButtonElement>(
				"button.ds-atom-pagination-btn:not(:disabled)",
			) ?? [],
		);
		const focused = document.activeElement as HTMLButtonElement;
		const idx = buttons.indexOf(focused);
		if (idx === -1) return;
		if (e.key === "ArrowLeft" && idx > 0) {
			e.preventDefault();
			buttons[idx - 1]!.focus();
		} else if (e.key === "ArrowRight" && idx < buttons.length - 1) {
			e.preventDefault();
			buttons[idx + 1]!.focus();
		}
	}

	if (variant === "compact") {
		return (
			<nav
				ref={ref}
				aria-label={ariaLabel}
				className={`ds-atom-pagination${className ? ` ${className}` : ""}`}
				style={style}
			>
				<div style={{ display: "flex", alignItems: "center", gap: 8 }}>
					<IconButton
						size="sm"
						className="ds-atom-pagination-icbtn"
						label="Previous page"
						icon={<ChevronLeft size={11} />}
						disabled={currentPage <= 1}
						onClick={() => onPageChange(currentPage - 1)}
					/>
					<span className="ds-atom-pagination-count" aria-live="polite">
						{currentPage} / {totalPages}
					</span>
					<IconButton
						size="sm"
						className="ds-atom-pagination-icbtn"
						label="Next page"
						icon={<ChevronRight size={11} />}
						disabled={currentPage >= totalPages}
						onClick={() => onPageChange(currentPage + 1)}
					/>
				</div>
			</nav>
		);
	}

	const pages = getPageRange(currentPage, totalPages);
	let ellipsisCount = 0;
	const pageItems = pages.map((p) => {
		if (p === "…") {
			ellipsisCount += 1;
			return { kind: "ellipsis" as const, key: `ellipsis-${ellipsisCount}` };
		}
		return { kind: "page" as const, page: p, key: `page-${p}` };
	});

	return (
		<nav
			ref={ref}
			aria-label={ariaLabel}
			className={`ds-atom-pagination${className ? ` ${className}` : ""}`}
			style={style}
		>
			<ol ref={listRef} className="ds-atom-pagination-list" onKeyDown={handleListKeyDown}>
				<li>
					<IconButton
						size="sm"
						className="ds-atom-pagination-icbtn"
						label="Previous page"
						icon={<ChevronLeft size={12} />}
						disabled={currentPage <= 1}
						onClick={() => onPageChange(currentPage - 1)}
					/>
				</li>
				{pageItems.map((item) =>
					item.kind === "ellipsis" ? (
						<li key={item.key} aria-hidden="true">
							<span className="ds-atom-pagination-ellipsis" aria-hidden="true">
								…
							</span>
						</li>
					) : (
						<li key={item.key}>
							<button
								type="button"
								className="ds-atom-pagination-btn"
								aria-label={`Page ${item.page}`}
								aria-current={item.page === currentPage ? "page" : undefined}
								onClick={() => item.page !== currentPage && onPageChange(item.page)}
							>
								{item.page}
							</button>
						</li>
					),
				)}
				<li>
					<IconButton
						size="sm"
						className="ds-atom-pagination-icbtn"
						label="Next page"
						icon={<ChevronRight size={12} />}
						disabled={currentPage >= totalPages}
						onClick={() => onPageChange(currentPage + 1)}
					/>
				</li>
			</ol>
			<span className="ds-atom-pagination-label" aria-live="polite">
				Page {currentPage} of {totalPages}
			</span>
		</nav>
	);
});
