import type { Ref, SVGAttributes } from "react";

// `fill` and `color` are omitted from the inherited SVG attributes because this
// component already owns both names with different meanings: `fill` is a boolean
// toggling the area under the line, not an SVG paint value. Renaming them would
// be a breaking change for every existing caller, so the SVG attributes lose.
export interface SparklineProps extends Omit<SVGAttributes<SVGSVGElement>, "color" | "fill"> {
	data: number[];
	width?: number;
	height?: number;
	color?: string;
	fill?: boolean;
	/** Accessible label. Defaults to "Trend chart". */
	ariaLabel?: string;
	/** Ref to the root `<svg>`. */
	ref?: Ref<SVGSVGElement>;
}

export function Sparkline({
	data,
	width = 100,
	height = 28,
	color = "var(--amber)",
	fill = true,
	ariaLabel = "Trend chart",
	className,
	style,
	ref,
	...rest
}: SparklineProps) {
	if (data.length < 2) {
		if (process.env.NODE_ENV !== "production") {
			console.warn("Sparkline: data must have at least 2 points; received", data.length);
		}
		return null;
	}

	const min = Math.min(...data);
	const max = Math.max(...data);
	const range = max - min;
	// A flat series runs through the middle; along the bottom edge it read as zero.
	const yOf = (v: number) =>
		range === 0 ? height / 2 : height - ((v - min) / range) * (height - 4) - 2;

	const points = data
		.map((v, i) => {
			const x = (i / (data.length - 1)) * width;
			return `${x},${yOf(v)}`;
		})
		.join(" ");

	const fillPath = `M0,${height} L${points} L${width},${height} Z`;

	const last = data[data.length - 1]!;
	const dotY = yOf(last);

	return (
		<svg
			ref={ref}
			width={width}
			height={height}
			viewBox={`0 0 ${width} ${height}`}
			className={className}
			// The end dot is centred on the right edge; clipping cut it in half.
			style={{ display: "block", overflow: "visible", ...style }}
			role="img"
			aria-label={ariaLabel}
			{...rest}
		>
			{fill && <path d={fillPath} fill={color} opacity=".1" />}
			<polyline
				points={points}
				fill="none"
				stroke={color}
				strokeWidth="1.5"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
			<circle cx={width} cy={dotY} r="2.5" fill={color} />
		</svg>
	);
}
