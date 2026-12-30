import { type HTMLAttributes, forwardRef, useEffect, useState } from "react";

export interface RelativeTimeProps extends HTMLAttributes<HTMLTimeElement> {
	/** Date to format. Accepts Date object, ISO string, or Unix ms timestamp. */
	date: Date | string | number;
	/** Optional prefix rendered in --ink-4 color before the relative string (e.g. "Applied"). */
	prefix?: string;
	/** Recompute interval in ms. Pass 0 to disable live updates. @default 60000 */
	updateInterval?: number;
}

const MINUTE_MS = 60_000;

function isValidDate(d: Date): boolean {
	return !Number.isNaN(d.getTime());
}

/**
 * "5m", "3h" or "12d" for a span under 30 days, or null beyond that. A past span rounds
 * down ("5m ago" until the sixth minute is complete) and a future one rounds up, so a
 * time five minutes away reads "in 5m" rather than "in 4m" a moment after it is set.
 */
function shortSpan(ms: number, round: (n: number) => number): string | null {
	const minutes = round(ms / MINUTE_MS);
	const hours = round(minutes / 60);
	const days = round(hours / 24);
	if (minutes < 60) return `${minutes}m`;
	if (hours < 24) return `${hours}h`;
	if (days < 30) return `${days}d`;
	return null;
}

function format(d: Date): string {
	if (!isValidDate(d)) return "";
	const diffMs = Date.now() - d.getTime();
	const isFuture = diffMs < 0;
	if (!isFuture && diffMs < MINUTE_MS) return "just now";

	const span = shortSpan(Math.abs(diffMs), isFuture ? Math.ceil : Math.floor);
	if (span === null) return d.toLocaleDateString();
	return isFuture ? `in ${span}` : `${span} ago`;
}

export const RelativeTime = forwardRef<HTMLTimeElement, RelativeTimeProps>(function RelativeTime(
	{ date, prefix, updateInterval = 60_000, className, style, ...rest },
	ref,
) {
	const d = new Date(date);
	const [rel, setRel] = useState(() => format(d));

	useEffect(() => {
		setRel(format(new Date(date)));
		if (updateInterval === 0) return;
		const id = globalThis.setInterval(() => setRel(format(new Date(date))), updateInterval);
		return () => globalThis.clearInterval(id);
	}, [date, updateInterval]);

	return (
		<time
			ref={ref}
			dateTime={isValidDate(d) ? d.toISOString() : undefined}
			title={isValidDate(d) ? d.toLocaleString() : undefined}
			className={`ds-atom-relative-time${className ? ` ${className}` : ""}`}
			style={style}
			{...rest}
		>
			{prefix ? <span style={{ color: "var(--ink-4)" }}>{prefix} </span> : null}
			{rel}
		</time>
	);
});
