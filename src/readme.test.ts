import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const CATEGORIES = [
	"inputs",
	"overlays",
	"surfaces",
	"data-display",
	"feedback",
	"interaction",
	"layout",
	"display",
	"patterns",
	"foundation",
];

const root = join(__dirname, "..");
const readme = readFileSync(join(root, "README.md"), "utf8");
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));

function componentsIn(category: string): string[] {
	const dir = join(__dirname, category);
	return readdirSync(dir).filter((name) => statSync(join(dir, name)).isDirectory());
}

/**
 * The README's component lists were hand-maintained and had drifted: Field and
 * FilterNav were missing entirely. The headline count is checked separately, against
 * the Overview catalogue, in overview-links.test.ts.
 */
describe("README", () => {
	const components = CATEGORIES.flatMap(componentsIn);

	it("names every component", () => {
		const section = readme.slice(readme.indexOf("## Components"), readme.indexOf("## Hooks"));
		const listed = new Set(section.match(/[A-Z][A-Za-z]+/g));
		expect(components.filter((name) => !listed.has(name))).toEqual([]);
	});
});

describe("package.json exports", () => {
	it("resolves for every kind of consumer, not only `import`", () => {
		// With only an `import` condition, anything resolving through `require`
		// (Jest in CommonJS mode, Node's require of an ES module) got
		// ERR_PACKAGE_PATH_NOT_EXPORTED. `default` matches both.
		for (const entry of [".", "./hooks", "./icons", "./components/*"]) {
			expect(Object.keys(pkg.exports[entry]), entry).toEqual(["types", "default"]);
		}
	});

	it("exposes package.json itself", () => {
		expect(pkg.exports["./package.json"]).toBe("./package.json");
	});
});
