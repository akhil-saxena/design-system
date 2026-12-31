import { createRequire } from "node:module";
import { type Page, expect, test } from "@playwright/test";
import type { AxeResults } from "axe-core";

/**
 * Runs axe over every story. `DS_BRAND=monochrome` checks the other brand, which matters
 * because the brand changes the colours, and contrast is where most violations are.
 */
const BRAND = process.env.DS_BRAND ?? "default";
const PARTS = 4;
const AXE = createRequire(import.meta.url).resolve("axe-core/axe.min.js");

async function check(page: Page, id: string): Promise<string[]> {
	await page.goto(`/iframe.html?id=${id}&viewMode=story&globals=brand:${BRAND}`);
	await page.waitForFunction(
		() =>
			document.body.classList.contains("sb-show-main") ||
			document.body.classList.contains("sb-show-errordisplay"),
	);
	// So axe does not read the colours of something half faded in.
	await page.addStyleTag({
		content:
			"*,*::before,*::after{animation:none !important;transition:none !important;caret-color:transparent !important}",
	});
	await page.evaluate(() => document.fonts.ready.then(() => undefined));
	await page.addScriptTag({ path: AXE });

	return page.evaluate(async (brand) => {
		if (document.body.classList.contains("sb-show-errordisplay")) return ["the story crashed"];
		// Without this, a brand that stopped being applied would pass as the default one.
		const applied = document.documentElement.dataset.brand ?? "default";
		if (applied !== brand) return [`asked for the ${brand} brand and got ${applied}`];

		const { axe } = window as unknown as {
			axe: { run: (selector: string) => Promise<AxeResults> };
		};
		// The story only, not Storybook's own page around it.
		const { violations } = await axe.run("#storybook-root");
		return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
	}, BRAND);
}

for (let part = 0; part < PARTS; part += 1) {
	test(`${BRAND} brand, part ${part + 1} of ${PARTS}`, async ({ page, request }) => {
		const index = (await (await request.get("/index.json")).json()) as {
			entries: Record<string, { id: string; type: string }>;
		};
		const ids = Object.values(index.entries)
			.filter((entry) => entry.type === "story")
			.map((entry) => entry.id);
		expect(ids.length).toBeGreaterThan(500);

		const bad: string[] = [];
		for (const id of ids.filter((_, i) => i % PARTS === part)) {
			for (const problem of await check(page, id)) bad.push(`${id} — ${problem}`);
		}
		expect(bad).toEqual([]);
	});
}
