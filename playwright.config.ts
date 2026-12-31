import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
	testDir: "./tests/visual",
	// These two compare against screenshots recorded on macOS. Fonts render differently
	// elsewhere, so on Linux (CI) they would only report the platform.
	testIgnore:
		process.platform === "darwin" ? [] : ["storybook.spec.ts", "brand-independence.spec.ts"],
	fullyParallel: true,
	forbidOnly: !!process.env.CI,
	retries: process.env.CI ? 2 : 0,
	workers: process.env.CI ? 1 : undefined,
	timeout: 300_000, // 5 min per test — single test iterates all stories (v0.6.0: ~145+ stories)
	reporter: [["html", { outputFolder: "playwright-report", open: "never" }]],
	use: {
		baseURL: "http://localhost:6006",
		trace: "on-first-retry",
	},
	projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
	webServer: {
		command: "npm run storybook -- --quiet --no-open",
		url: "http://localhost:6006",
		reuseExistingServer: !process.env.CI,
		timeout: 120_000,
	},
});
