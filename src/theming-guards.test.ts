import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { needsDarkWrapper } from "./_internals/darkContext";

const read = (file: string) => readFileSync(join(__dirname, file), "utf8");
const primitives = read("primitives.css");
const tokens = read("tokens.css");

/** The body of the first rule whose selector list contains `selector`. */
function ruleBody(css: string, selector: string): string {
	const start = css.indexOf(selector);
	if (start === -1) return "";
	const open = css.indexOf("{", start);
	return css.slice(open + 1, css.indexOf("}", open));
}

describe("theming guards", () => {
	it("paints no accent from a literal a theme cannot reach", () => {
		// Every one of these bypassed the token layer, so the monochrome theme still
		// showed amber on badges, alerts, date ranges and drag states.
		const literals =
			primitives.match(/rgba\(245, ?158, ?11[^)]*\)|#fbbf24|#d97706|#e8d9ac/gi) ?? [];
		const outsideComments = literals.filter((literal) => {
			const at = primitives.indexOf(literal);
			return primitives.lastIndexOf("/*", at) <= primitives.lastIndexOf("*/", at);
		});
		expect(outsideComments).toEqual([]);
	});

	it("keeps loading indicators moving under reduced motion", () => {
		const start = primitives.lastIndexOf("@media (prefers-reduced-motion: reduce)");
		const guard = primitives.slice(start);
		expect(guard).toContain(":not(.ds-atom-btn-spinner, .ds-atom-progress-dot, .ds-atom-skeleton)");
		// `revert` rolls back to the browser default of 0s, which froze them.
		expect(guard).not.toMatch(/animation-duration:\s*revert/);
	});

	it("shows keyboard focus on the number stepper", () => {
		expect(ruleBody(primitives, ".ds-atom-stepper:focus-within")).toContain("--focus");
	});

	it("re-declares the focus tokens for a scoped dark container", () => {
		// Everything after the first dark-only value is the dark block.
		const darkBlock = tokens.slice(tokens.indexOf("--amber-d: #fbbf24"));
		expect(darkBlock).toMatch(/--focus:\s*var\(--amber-d\)/);
		expect(darkBlock).toMatch(/--focus-ring:/);
		expect(darkBlock).toMatch(/--focus-ring-offset:/);
	});
});

describe("needsDarkWrapper", () => {
	afterEach(() => {
		document.documentElement.classList.remove("dark");
		document.body.innerHTML = "";
	});

	function anchorIn(className: string): HTMLElement {
		const scope = document.createElement("div");
		scope.className = className;
		const anchor = document.createElement("button");
		scope.append(anchor);
		document.body.append(scope);
		return anchor;
	}

	it("wraps a portal whose trigger is in a scoped dark container on a light page", () => {
		expect(needsDarkWrapper(anchorIn("dark"))).toBe(true);
	});

	it("does not wrap when the whole page is dark, so a root theme keeps its tokens", () => {
		document.documentElement.classList.add("dark");
		expect(needsDarkWrapper(anchorIn("dark"))).toBe(false);
		expect(needsDarkWrapper(anchorIn("light"))).toBe(false);
	});

	it("does not wrap on a light page", () => {
		expect(needsDarkWrapper(anchorIn("light"))).toBe(false);
		expect(needsDarkWrapper(null)).toBe(false);
	});
});
