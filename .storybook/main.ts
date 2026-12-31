import type { StorybookConfig } from "@storybook/react-vite";

const config: StorybookConfig = {
	stories: ["../src/**/*.mdx", "../src/**/*.stories.@(ts|tsx)"],
	addons: [
		{
			name: "@storybook/addon-essentials",
			options: {
				backgrounds: true, // keep toolbar button always mounted
				measure: false,
				outline: false,
			},
		},
		// The Accessibility panel, in local development only: it adds about 340 KB
		// (compressed) to every page. The published build does without it, and the same
		// rules run over every story in CI through .storybook/test-runner.ts.
		...(process.argv.includes("build") ? [] : ["@storybook/addon-a11y"]),
	],
	staticDirs: ["./public"],
	framework: { name: "@storybook/react-vite", options: {} },
	docs: { autodocs: "tag" },
	typescript: { check: false, reactDocgen: "react-docgen-typescript" },
};

export default config;
