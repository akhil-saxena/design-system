import { defineConfig, devices } from "@playwright/test";

const url = "http://127.0.0.1:6006";

/** `npm run test:a11y` uses a running Storybook or starts one; `:built` serves storybook-static. */
export default defineConfig({
	testDir: "./tests/a11y",
	fullyParallel: true,
	forbidOnly: !!process.env.CI,
	workers: process.env.CI ? 2 : 4,
	timeout: 300_000,
	use: { baseURL: url },
	projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
	webServer: {
		command: process.env.STORYBOOK_BUILT
			? "python3 -m http.server 6006 --bind 127.0.0.1 -d storybook-static"
			: "npm run storybook -- --quiet --ci --host 127.0.0.1",
		url: `${url}/index.json`,
		reuseExistingServer: !process.env.CI,
		timeout: 120_000,
	},
});
