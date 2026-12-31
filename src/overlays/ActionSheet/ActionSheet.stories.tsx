import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { Button } from "../../inputs/Button";
import { ActionSheet } from "./index";

const meta: Meta<typeof ActionSheet> = {
	title: "Overlays / ActionSheet",
	tags: ["autodocs"],
	component: ActionSheet,
	parameters: {
		docs: {
			description: {
				component:
					"iOS-style bottom-anchored action list — a rounded block of tappable items plus a separate Cancel block. Backdrop tap, Cancel, and Esc dismiss. Pair with useLongPress for touch 'long-press → actions'.",
			},
		},
	},
	argTypes: {
		open: { control: false, description: "Shows the sheet. The button in the story sets it." },
		onClose: { control: false, description: "Called when the sheet wants to close." },
		items: { control: "object", description: "The actions, top to bottom." },
		cancelLabel: {
			control: "text",
			description: "Text of the button that closes without choosing.",
		},
		ariaLabel: { control: "text", description: "Name of the list for screen readers." },
	},
};
export default meta;
type Story = StoryObj<typeof meta>;

/** Slides up from the bottom. Arrow keys move, Enter picks, Escape or a tap outside closes. */
export const Default: Story = {
	render: (args) => {
		const [open, setOpen] = useState(false);
		return (
			<div style={{ padding: 24 }}>
				<Button onClick={() => setOpen(true)}>Open actions</Button>
				<ActionSheet
					items={[
						{ label: "Edit", onSelect: () => {} },
						{ label: "Duplicate", onSelect: () => {} },
						{ label: "Delete", variant: "destructive", onSelect: () => {} },
					]}
					{...args}
					open={open}
					onClose={() => setOpen(false)}
				/>
			</div>
		);
	},
};
