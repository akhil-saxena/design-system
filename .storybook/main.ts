import type { StorybookConfig } from "@storybook/react-vite";

const config: StorybookConfig = {
	stories: ["../src/**/*.mdx", "../src/**/*.stories.@(ts|tsx)"],
	addons: [
		"@storybook/addon-docs",
		// The Accessibility panel, in local development only: it adds about 340 KB
		// (compressed) to every page. The published build does without it, and the same
		// rules run over every story in CI through tests/a11y.
		...(process.argv.includes("build") ? [] : ["@storybook/addon-a11y"]),
	],
	storySorts: [
		{
			order: [
				"Overview",
				"Foundation",
				"Inputs",
				"Data Display",
				"Display",
				"Feedback",
				"Interaction",
				"Layout",
				"Overlays",
				"Patterns",
				"Internals",
			],
		},
	],
	staticDirs: ["./public"],
	framework: { name: "@storybook/react-vite", options: {} },
	features: { measure: false, outline: false },
	// Vite only finds this one after the first page has loaded, and then reloads every open
	// page. That fails whichever browser tests are running at the time.
	viteFinal: (config) => ({
		...config,
		optimizeDeps: {
			...config.optimizeDeps,
			include: [...(config.optimizeDeps?.include ?? []), "react/jsx-dev-runtime"],
		},
	}),
};

export default config;
