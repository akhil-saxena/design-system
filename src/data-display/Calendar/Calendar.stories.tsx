import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Calendar, type CalendarEvent } from ".";
const SRC = {
	MonthDefault: `<Calendar
  selectedDate={new Date(2026, 3, 1)}
  onSelectedDateChange={() => {}}
/>`,
	MonthWithEvents: `const [selected, setSelected] = useState(new Date(2026, 3, 1));
return (
  <Calendar
    events={events}
    selectedDate={selected}
    onSelectedDateChange={setSelected} nowOverride={PINNED_NOW} />
);`,
	MonthOverflowChips: `const [selected, setSelected] = useState(new Date(2026, 3, 1));
return (
  <Calendar
    events={events}
    selectedDate={selected}
    onSelectedDateChange={setSelected}
    maxVisibleEventsPerDay={3} nowOverride={PINNED_NOW} />
);`,
	MultiDayEvent: `const [selected, setSelected] = useState(new Date(2026, 3, 1));
return (
  <Calendar
    events={[
      { id: "m1", date: new Date(2026, 3, 5), endDate: new Date(2026, 3, 8), label: "Phase 1", color: "var(--purple-l)" },
      { id: "m2", date: new Date(2026, 3, 20), endDate: new Date(2026, 3, 22), label: "Hackathon", color: "var(--green-vivid)" },
    ]}
    selectedDate={selected}
    onSelectedDateChange={setSelected} nowOverride={PINNED_NOW} />
);`,
	WeekView: `const [selected, setSelected] = useState(new Date(2026, 3, 6));
return (
  <Calendar
    defaultView="week"
    events={events}
    selectedDate={selected}
    onSelectedDateChange={setSelected} nowOverride={PINNED_NOW} />
);`,
	DayView: `const [selected, setSelected] = useState(new Date(2026, 3, 15));
return (
  <Calendar
    defaultView="day"
    events={events}
    selectedDate={selected}
    onSelectedDateChange={setSelected} nowOverride={PINNED_NOW} />
);`,
	AgendaSlot: `<div style={{ display: "flex", flexWrap: "wrap", gap: 24 }}>
  <div style={{ flex: "1 1 480px", minWidth: 0 }}>
    <Calendar events={events} selectedDate={selectedDate} onSelectedDateChange={() => {}} />
  </div>
  <div style={{ flex: "0 1 300px", minWidth: 0 }}>
    <h3>Upcoming</h3>
    <Calendar.Agenda events={events} nowOverride={PINNED_NOW} />
  </div>
</div>`,
	SundayFirst: `<Calendar
  selectedDate={new Date(2026, 3, 1)}
  onSelectedDateChange={() => {}}
  weekStart={0}
/>`,
	DarkMode: `const [selected, setSelected] = useState(new Date(2026, 3, 1));
return (
  <Calendar
    events={events}
    selectedDate={selected}
    onSelectedDateChange={setSelected} nowOverride={PINNED_NOW} />
);`,
	Playground: `const [selected, setSelected] = useState(null);
const [view, setView] = useState("month");
return (
  <Calendar
    view={view}
    onViewChange={setView}
    events={events}
    selectedDate={selected}
    onSelectedDateChange={setSelected} nowOverride={PINNED_NOW} />
);`,
};

const meta: Meta<typeof Calendar> = {
	title: "Data Display/Calendar",
	component: Calendar,
	tags: ["autodocs"],
	globals: { backgrounds: { value: "white" } },
	parameters: {
		layout: "padded",
		backgrounds: {
			options: {
				white: { name: "white", value: "#ffffff" },
				light: { name: "light", value: "#f5f3f0" },
				dark: { name: "dark", value: "#1c1917" },
			},
		},
		docs: {
			description: {
				component:
					"A calendar that shows events, with month, week and day views and a switch between them. Each event is a chip on its day; when a day has more than fit, a “+N more” control opens the rest (a popover on desktop, a sheet on a phone). The day view is an hour grid with a line for the current time. The month grid is one tab stop: arrow keys move by day and week. `Calendar.Agenda` is a separate list of the same events. `selectedDate` and `view` can each be controlled or left to the component.",
			},
		},
	},
	argTypes: {
		defaultView: {
			control: "select",
			options: ["month", "week", "day"],
			description: "Initial view when uncontrolled.",
		},
		view: {
			control: "select",
			options: ["month", "week", "day"],
			description: "Controlled active view; omit for uncontrolled.",
		},
		weekStart: {
			control: "select",
			options: [0, 1],
			description: "Day the week starts on: 0 = Sunday, 1 = Monday.",
		},
		maxVisibleEventsPerDay: {
			control: "number",
			description: "Maximum event chips shown per day cell before a '+N more' overflow trigger.",
		},
		ariaLabel: { control: "text", description: "Accessible label for the calendar region." },
		events: { control: false, description: "Array of events to display as chips on day cells." },
		selectedDate: {
			control: false,
			description: "The selected date, when controlled. It is highlighted on the grid.",
		},
		onSelectedDateChange: {
			control: false,
			description: "Called with the date of the day the user picked.",
		},
		onViewChange: { control: false, description: "Called with the view the user switched to." },
		dayViewHeight: {
			control: "number",
			description: "Height in px of the day view's scrolling hour grid.",
		},
		nowOverride: {
			control: false,
			description:
				"Fixes “now”, which positions the current-time line and the today marker. For tests and stories.",
		},
		className: { control: false, description: "Class name added to the root element." },
		style: { control: false, description: "Inline styles for the root element." },
	},
};
export default meta;
type Story = StoryObj<typeof Calendar>;

// ─── Fixtures ─────────────────────────────────────────────────────────────

const APRIL_2026 = new Date(2026, 3, 1);

const BASE_EVENTS: CalendarEvent[] = [
	{
		id: "e1",
		date: new Date(2026, 3, 3),
		label: "Client call",
		color: "var(--blue-vivid, #1d6aff)",
	},
	{
		id: "e2",
		date: new Date(2026, 3, 7),
		label: "Planning meeting",
		color: "var(--purple-l)",
	},
	{
		id: "e3",
		date: new Date(2026, 3, 12),
		label: "Design review",
		color: "var(--green-vivid, #16a34a)",
	},
	{
		id: "e4",
		date: new Date(2026, 3, 15),
		label: "Project deadline",
		color: "var(--red-vivid, #dc2626)",
	},
	{
		id: "e5",
		date: new Date(2026, 3, 18),
		label: "Team standup",
	},
	{
		id: "e6",
		date: new Date(2026, 3, 22),
		label: "Sprint review",
		color: "var(--green-vivid, #16a34a)",
	},
	{
		id: "e7",
		date: new Date(2026, 3, 25),
		label: "Sync meeting",
		color: "var(--blue-vivid, #1d6aff)",
	},
];

const OVERFLOW_EVENTS: CalendarEvent[] = [
	...BASE_EVENTS,
	{
		id: "o1",
		date: new Date(2026, 3, 12),
		label: "Design review",
		color: "var(--purple-l)",
	},
	{ id: "o2", date: new Date(2026, 3, 12), label: "PM sync", color: "var(--blue-vivid, #1d6aff)" },
	{ id: "o3", date: new Date(2026, 3, 12), label: "Retro" },
	{
		id: "o4",
		date: new Date(2026, 3, 12),
		label: "Sprint planning",
		color: "var(--green-vivid, #16a34a)",
	},
];

const MULTIDAY_EVENTS: CalendarEvent[] = [
	{
		id: "m1",
		date: new Date(2026, 3, 5),
		endDate: new Date(2026, 3, 8),
		label: "Sprint 12",
		color: "var(--purple-l)",
	},
	{
		id: "m2",
		date: new Date(2026, 3, 20),
		endDate: new Date(2026, 3, 22),
		label: "Hackathon",
		color: "var(--green-vivid, #16a34a)",
	},
];

const WEEK_EVENTS: CalendarEvent[] = [
	{
		id: "w1",
		date: new Date(2026, 3, 6, 10, 0),
		label: "Team standup",
		color: "var(--blue-vivid, #1d6aff)",
	},
	{
		id: "w2",
		date: new Date(2026, 3, 7, 14, 0),
		label: "Design review",
		color: "var(--purple-l)",
	},
	{
		id: "w3",
		date: new Date(2026, 3, 8, 11, 0),
		label: "Sync meeting",
		color: "var(--green-vivid, #16a34a)",
	},
	{
		id: "w4",
		date: new Date(2026, 3, 10, 15, 0),
		label: "Sprint review",
	},
];

const DAY_EVENTS: CalendarEvent[] = [
	// All-day (midnight)
	{
		id: "d0",
		date: new Date(2026, 3, 15, 0, 0),
		label: "Project deadline",
		color: "var(--red-vivid, #dc2626)",
	},
	// Hourly
	{
		id: "d1",
		date: new Date(2026, 3, 15, 9, 0),
		label: "Morning sync",
		color: "var(--blue-vivid, #1d6aff)",
	},
	{
		id: "d2",
		date: new Date(2026, 3, 15, 11, 0),
		label: "Design review",
		color: "var(--purple-l)",
	},
	{
		id: "d3",
		date: new Date(2026, 3, 15, 14, 0),
		label: "PM sync",
		color: "var(--green-vivid, #16a34a)",
	},
	{ id: "d4", date: new Date(2026, 3, 15, 16, 30), label: "Retro" },
];

// ─── Stories ──────────────────────────────────────────────────────────────

export const MonthDefault: Story = {
	args: {
		selectedDate: APRIL_2026,
		onSelectedDateChange: () => {},
	},
	parameters: { docs: { source: { code: SRC.MonthDefault } } },
};

// The "today" ring is clock-derived, so a story that pins only `selectedDate`
// still renders differently tomorrow. Pinning the clock as well makes every
// Calendar baseline stable over time; APRIL_2026 is the month these fixtures
// describe.
const PINNED_NOW = new Date(2026, 3, 15, 10, 30);

export const MonthWithEvents: Story = {
	parameters: { docs: { source: { code: SRC.MonthWithEvents } } },
	render: () => {
		const [selected, setSelected] = useState<Date>(APRIL_2026);
		return (
			<Calendar
				events={BASE_EVENTS}
				selectedDate={selected}
				onSelectedDateChange={setSelected}
				nowOverride={PINNED_NOW}
			/>
		);
	},
};

export const MonthOverflowChips: Story = {
	name: "Month - Overflow Chips (+N more)",
	parameters: { docs: { source: { code: SRC.MonthOverflowChips } } },
	render: () => {
		const [selected, setSelected] = useState<Date>(APRIL_2026);
		return (
			<Calendar
				events={OVERFLOW_EVENTS}
				selectedDate={selected}
				onSelectedDateChange={setSelected}
				maxVisibleEventsPerDay={3}
				nowOverride={PINNED_NOW}
			/>
		);
	},
};

export const MultiDayEvent: Story = {
	name: "Month - Multi-day events",
	parameters: { docs: { source: { code: SRC.MultiDayEvent } } },
	render: () => {
		const [selected, setSelected] = useState<Date>(APRIL_2026);
		return (
			<Calendar
				events={MULTIDAY_EVENTS}
				selectedDate={selected}
				onSelectedDateChange={setSelected}
				nowOverride={PINNED_NOW}
			/>
		);
	},
};

export const WeekView: Story = {
	name: "Week View",
	parameters: { docs: { source: { code: SRC.WeekView } } },
	render: () => {
		const [selected, setSelected] = useState<Date>(new Date(2026, 3, 6));
		return (
			<Calendar
				defaultView="week"
				events={WEEK_EVENTS}
				selectedDate={selected}
				onSelectedDateChange={setSelected}
				nowOverride={PINNED_NOW}
			/>
		);
	},
};

export const DayView: Story = {
	name: "Day View",
	parameters: {
		docs: {
			description: {
				story:
					"Day view with a fixed-height scrollable time grid (`dayViewHeight={480}`). An amber line marks the current time - visible when viewing today.",
			},
			source: { code: SRC.DayView },
		},
	},
	render: () => {
		// Pinned rather than `new Date()`: the day view's current-time line and its
		// initial scroll position both derive from the clock, so a live date made
		// this story render at a different height on every run and its visual
		// baseline could never settle. `nowOverride` keeps the time line visible
		// while making the output deterministic.
		const pinnedNow = new Date(2026, 3, 15, 10, 30);
		const [selected, setSelected] = useState<Date>(pinnedNow);
		return (
			<Calendar
				defaultView="day"
				events={DAY_EVENTS}
				selectedDate={selected}
				onSelectedDateChange={setSelected}
				dayViewHeight={480}
				nowOverride={pinnedNow}
			/>
		);
	},
};

export const AgendaSlot: Story = {
	name: "Calendar.Agenda slot",
	parameters: { docs: { source: { code: SRC.AgendaSlot } } },
	// The agenda sits beside the calendar where there is room, and under it on a phone.
	render: () => (
		<div style={{ display: "flex", flexWrap: "wrap", gap: 24 }}>
			<div style={{ flex: "1 1 480px", minWidth: 0 }}>
				<Calendar events={BASE_EVENTS} selectedDate={APRIL_2026} onSelectedDateChange={() => {}} />
			</div>
			<div style={{ flex: "0 1 300px", minWidth: 0 }}>
				<h3 style={{ margin: "0 0 12px", fontFamily: "var(--font-display)", fontSize: 14 }}>
					Upcoming
				</h3>
				<Calendar.Agenda events={BASE_EVENTS} />
			</div>
		</div>
	),
};

export const SundayFirst: Story = {
	name: "Week Start - Sunday",
	args: {
		selectedDate: APRIL_2026,
		onSelectedDateChange: () => {},
		weekStart: 0,
	},
	parameters: { docs: { source: { code: SRC.SundayFirst } } },
};

export const DarkMode: Story = {
	globals: { theme: "dark" },
	parameters: { docs: { source: { code: SRC.DarkMode } } },
	decorators: [
		(Story) => (
			<div
				style={{
					background: "var(--cream-2)",
					padding: 16,
					borderRadius: 8,
					overflowX: "auto",
					minWidth: 0,
				}}
			>
				<Story />
			</div>
		),
	],
	render: () => {
		const [selected, setSelected] = useState<Date>(APRIL_2026);
		return (
			<Calendar
				events={BASE_EVENTS}
				selectedDate={selected}
				onSelectedDateChange={setSelected}
				nowOverride={PINNED_NOW}
			/>
		);
	},
};

// Story notes for the docs page, kept in one place so they read as a set.
const NOTES: Array<[{ parameters?: Record<string, unknown> }, string]> = [
	[MonthDefault, "The month view with a date selected and no events."],
	[MonthWithEvents, "Events as chips on their days. Hover a chip for its details."],
	[
		MonthOverflowChips,
		"A day with more events than `maxVisibleEventsPerDay` shows a “+N more” control that opens the rest.",
	],
	[MultiDayEvent, "An event with an `endDate` shows on every day it covers."],
	[WeekView, "The week view: one column a day."],
	[
		DayView,
		"The day view: all-day events on top, then an hour grid with a line at the current time.",
	],
	[AgendaSlot, "`Calendar.Agenda` lists the same events in date order, beside or below the grid."],
	[SundayFirst, "`weekStart={0}` starts the week on Sunday."],
	[DarkMode, "On a dark surface."],
];
for (const [story, note] of NOTES) {
	const docs = (story.parameters?.docs ?? {}) as Record<string, unknown>;
	story.parameters = { ...story.parameters, docs: { ...docs, description: { story: note } } };
}
