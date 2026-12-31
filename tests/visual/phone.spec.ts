import { type Page, devices, expect, test } from "@playwright/test";

const { defaultBrowserType: _, ...phone } = devices["iPhone 13"];

type Entry = { id: string; type: "story" | "docs" };

const open = async (page: Page, { id, type }: Entry) => {
	await page.goto(`/iframe.html?id=${id}&viewMode=${type}`);
	await page.waitForFunction(
		() =>
			document.body.classList.contains("sb-show-main") ||
			document.body.classList.contains("sb-show-errordisplay"),
	);
	await page.evaluate(() => document.fonts.ready.then(() => undefined));
};

/** What is wrong with the page on a phone, or null. */
const problem = (page: Page) =>
	page.evaluate(() => {
		if (document.body.classList.contains("sb-show-errordisplay")) {
			return `error: ${document.querySelector("#error-message")?.textContent?.slice(0, 120)}`;
		}
		const { scrollWidth, clientWidth } = document.documentElement;
		return scrollWidth > clientWidth + 1 ? `${scrollWidth - clientWidth}px too wide` : null;
	});

test.describe("on a phone", () => {
	test.use(phone);

	for (const type of ["story", "docs"] as const) {
		test(`every ${type} page renders and fits the screen`, async ({ context, request }) => {
			const index = (await (await request.get("/index.json")).json()) as {
				entries: Record<string, Entry>;
			};
			const queue = Object.values(index.entries).filter((entry) => entry.type === type);
			expect(queue.length).toBeGreaterThan(50);

			const bad: string[] = [];
			const visit = async () => {
				const page = await context.newPage();
				for (let entry = queue.shift(); entry; entry = queue.shift()) {
					await open(page, entry);
					// Some stories open or measure themselves just after they mount.
					await page.waitForTimeout(100);
					const found = await problem(page);
					if (found) bad.push(`${entry.id}: ${found}`);
				}
			};
			await Promise.all([visit(), visit(), visit(), visit()]);
			expect(bad).toEqual([]);
		});
	}
});

for (const touch of [true, false]) {
	test.describe(touch ? "with a finger" : "with a mouse", () => {
		test.use(touch ? phone : {});

		test(`shortcut hints are ${touch ? "hidden" : "shown"}`, async ({ page }) => {
			const see = async (selector: string) => {
				const hint = page.locator(selector).first();
				await expect(hint).toBeAttached();
				await expect(hint).toBeVisible({ visible: !touch });
			};
			await open(page, { id: "overlays-commandpalette--default", type: "story" });
			await see("#storybook-root .ds-atom-kbd");
			await page.getByRole("button", { name: /Open Command Palette/ }).click();
			await see(".ds-atom-cmd-search .ds-atom-kbd");
			await see(".ds-atom-cmd-item-shortcut .ds-atom-kbd");

			await open(page, { id: "inputs-inlineaddrow--default", type: "story" });
			await page.getByRole("button", { name: /Add a question/ }).click();
			await see(".ds-atom-inline-add-hint");

			await open(page, { id: "interaction-richtext--hints", type: "story" });
			await page.locator(".ProseMirror").click();
			await see(".ds-atom-richtext-hints .ds-atom-kbd");

			// The word to type is not a shortcut, so it stays.
			await open(page, { id: "inputs-kbd--inline-in-text", type: "story" });
			await expect(page.locator(".ds-atom-kbd").first()).toBeVisible();
		});
	});
}
