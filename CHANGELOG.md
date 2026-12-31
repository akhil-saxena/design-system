# Changelog

All notable changes to `@akhil-saxena/design-system` are documented here.

Format: `## X.Y.Z — Release summary` with subsections per change type.

---

## Unreleased

### Fixed

- **`AppBar`'s `centered` links covered its logo** when the window was too narrow for both.
  The logo now moves left to make room. On phones a bar with `nav` puts its logo on the
  left and the links scroll; without `nav` the logo stays centred. `nav` is now wrapped in
  `.ds-atom-appbar-nav`, as in the default variant.

### Changed — tooling

- **Storybook 8.6 → 11.1.** Its test runner has no version for Storybook 11, so the
  accessibility checks moved to Playwright: `npm run test:a11y` still checks every story,
  and `DS_BRAND=monochrome` still selects the other brand. `test:visual:capture` is gone.
  Storybook's own interface now needs a recent browser: Chrome 147, Edge 150, Firefox 152
  or Safari 26.5. The components' browser support has not changed.

---

## 2.0.0 — Stable

The first stable 2.x release: `npm install @akhil-saxena/design-system` now installs it.
It contains the three betas below and a review of every component.

**Upgrading from 1.x:** read "BREAKING — read before upgrading" under `2.0.0-beta.1`. The
one everybody meets is that fonts are now a separate stylesheet you import yourself.

**Upgrading from a beta:** the entries marked **Behaviour change** are the ones to check.

### A review pass: behaviour the tests were not looking at

Typecheck, lint and 1,994 tests were green before any of this. Every item below was
found by reading the components, and each now has a test that fails without the fix.

### Fixed — on phones

- **Keyboard shortcuts were shown on touch devices.** The hints in `TextInput`,
  `CommandPalette`, `RichText` and `InlineAddRow` are now hidden when the pointer is
  coarse. `Kbd` has a new `hint` prop that does the same for your own hints; a plain
  `Kbd` still always shows.
- **`Calendar` was wider than a phone.** The header wraps, and the week view scrolls
  inside the calendar.
- **`AppBar` pushed its actions off a phone screen.** The nav scrolls inside the bar
  and the search field narrows.

### Fixed — overlays and keyboard

- **`TypeToConfirm` ran the destructive action from the Cancel button.** A document-level
  Enter listener confirmed whatever was focused. It now confirms through a form, as
  `ConfirmDialog` does, and it cancels on Escape, which it never did.
- **Escape closed the wrong layer.** `useDismiss` re-registered whenever its callback
  changed identity, so a Sheet re-rendered by its own dialog opening ended up above
  that dialog. The callback is now read through a ref.
- **Nested focus traps fought each other.** Only the innermost trap handles Tab.
- **A trigger could not close its own Select, MultiSelect, Popover or DatePicker.**
  The outside-click handler closed it on mousedown and the click reopened it.
- **Escape in a dropdown inside a Modal closed the Modal too.**
- **`Modal`'s `initialFocus` was ignored** in the default portaled mode.
- **`useKeyboardShortcut` matched modifiers loosely.** `"s"` fired on Cmd+S, `"?"` never
  fired, and `"alt+t"` never fired on macOS. **Behaviour change:** a combo now requires
  exactly the modifiers it names.
- **`ConfirmDialog` buttons were unreadable in dark mode** (a fixed white label on a
  fill that turns pale, as low as 1.17:1).

### Fixed — inputs

- **`FileInput` rejected every file for `accept="image/*"`**, and reported a 500 KB
  limit as "0 MB".
- **Controlled `ColorPicker` emitted invalid colours** such as `#ff0000fcfa` after two
  opacity changes, and rewrote the hex field while it was being typed. `ColorInput`
  had the same rewrite; it now tidies the text on blur.
- **`NumberStepper`** lost arrow-key steps on blur, emitted `0.30000000000000004` for a
  0.1 step, read `1,5` as 15, and fired `onChange` twice on Enter. **Behaviour change:**
  `onChange` no longer fires when the value has not changed.
- **Date paging skipped February** (31 January plus a month landed in March).
- **The date grid could lose its only tab stop** after paging, or put it on a disabled
  day. Home and End ignored a Monday week start.
- **`Calendar` and `Timeline` showed date-only strings a day early** west of UTC.
  `Calendar`'s day view also listed the selected day's events under another day's header.
- **`DatePicker`'s popover Cancel never reverted.**

### Fixed — data and feedback

- **`useTableSelection` compared counts, not rows**, so select-all showed checked on a
  page with nothing selected and then cleared instead of selecting. **Behaviour change:**
  `toggleAll` now adds or removes only the ids passed in and keeps the rest.
- **`DataGrid`'s Export and Archive buttons did nothing.** They were built in with no
  handler. **Behaviour change:** they are gone; pass your own through `bulkActions`.
  Also new: `emptyText`, `getRowLabel`, and `sortValue` on a column.
- **A table column's `width` left out its padding**, so columns rendered 24px wider than
  asked. **Behaviour change:** `width` is now the whole column.
- **`InfiniteList` could request the same page twice** when `onLoadMore` was an inline
  function, and `rootMargin` did nothing inside a scrolling panel.
- **`Pagination` used an ellipsis to hide a single page.** Its position label now sits
  beside the buttons.
- **`DataGrid` swallowed Space** for select-all, its toolbar and pagination buttons.
- **Releasing a column resize sorted that column.**
- **`Tabs` in manual mode** could not arrow past the tab next to the selected one.
- **`Snackbar.dismiss(staleId)`** cancelled the current snackbar's timer.
- **Cross-list `Sortable` never worked**: the list `id` was not passed to dnd-kit, so
  `onMove` reported invented ids. An empty list now accepts a drop.
- **`RelativeTime`** said "in 2880m" for two days ahead; it and `Timeline` threw on an
  invalid date.

### Fixed — keyboard reach and smaller items

- **`Popover` and `HoverCard` content could not be reached by keyboard.** Tab from the
  anchor now enters the portaled panel, Shift+Tab returns, and closing with focus
  inside hands it back to the anchor. `ContextMenu` is a `menu` of `menuitem`s with
  arrow, Home and End keys.
- **`InlineEditField`** re-ran a failed save on every blur and pulled focus back from
  wherever the user had gone. **Behaviour change:** an unedited value is not saved.
- **`CopyToClipboard`** stopped copying when given an `onClick`, and called `onCopy`
  before knowing the write had worked. **Behaviour change:** `onCopy` fires after success.
- **`SearchAndFilters`** ignored `value` after mount, and left the parent's query set
  after a suggestion was picked. Its input is now a `combobox`.
- **Dropdowns** took Home, End and Enter from the focused text field.
- **`useGridNavigation`** started from a stale cell after a click, and took arrow keys
  from inputs inside cells.
- **`Lightbox`** reopened on the last slide viewed. **`ActionSheet`** ran an action twice
  on a double tap. **`Sheet`** was announced as "title Close".
- **`Toggle`** kept a stale `aria-checked` when uncontrolled. **`StarRating`** arrow keys
  did not move focus. **`Select` and `MultiSelect`** announced the placeholder instead of
  their label, and dropped focus to `<body>` on close.
- **`SegmentedControl`** fell out of the tab order when its selected option was disabled.
- **`Coachmark`**'s Done did not close it or remember it, and blocked storage threw.
- **`Breadcrumbs`** called `onClick` with an empty object from the keyboard.
- **`RichText`** dropped a controlled value equal to the last one it had emitted.
- **`Carousel`** left off-screen slides in the tab order, and could show a blank
  viewport after slides were removed.
- **`RollingNumber`** was empty to screen readers. **`useSortableTable`** set state inside
  an updater. **`useLongPress`** and **`useResizableColumns`** could fire after unmount.
- **`TablePagination`** rendered "1–0 of 0".

### Fixed — theming

- **The monochrome theme leaked amber.** Hard-coded amber values in `primitives.css`
  now read tokens, and a new `--amber-edge` token covers the open DatePicker trigger.
- **Portaled overlays lost a root theme in dark mode.** They were wrapped in a `.dark`
  element that re-declared the default brand's tokens. The wrapper is now added only
  for a scoped `.dark` container on a light page.
- **Loading indicators froze under reduced motion**, the opposite of the documented intent.
- **`NumberStepper` had no focus indicator**, and focus rings were faint inside a scoped
  `.dark` container.

### Fixed — component-by-component pass

- **The monochrome accent looked like secondary text.** It is now near-black in light mode and
  near-white in dark mode.
- **`CommandPalette` could run a different command from the highlighted one** when a
  group's items were not next to each other in `items`.
- **`Modal`, `Sheet`, `BottomSheet` and `CommandPalette` closed on a drag** that started
  inside the panel and ended on the backdrop, such as selecting text.
- **`Tooltip` closed before the pointer could reach it**, replaced the trigger's own `ref`
  and `aria-describedby`, and could cover its trigger near a window edge.
- **`Lightbox` changed photo on a pinch**, and took Alt or Cmd with an arrow from the browser.
- **`HoverCard` stayed behind** when its anchor scrolled.
- **`BottomSheet`** had no way to close for a touch screen reader; an interrupted drag closed it.
- **`RichText`'s toolbar did not follow the caret.** Its link box now closes on Escape or an
  outside click, and adds `https://` to a bare domain.
- **`Sortable` blocked scrolling on touch screens.** **Behaviour change:** dragging by touch
  now starts after a short press and hold.
- **`Toast` and `Snackbar` could disappear while being read.** They pause on hover and
  focus, and a Snackbar action runs once.
- **`SplitHero`** hid the top of a form taller than the window.
- **`InlineEdit` and `InlineConfirm`** lost keyboard focus on finishing.
- **Nested landmarks:** an `AppBar` or `Footer` inside `AppShell` is no longer a second one.
- **Monochrome:** `Card`'s amber and dark surfaces and `Wizard`'s step number.
- **Contrast:** the borders of `InlineAddRow`, the Snackbar action, and hover on `SplitButton`.

### Added

- `ariaLabel` on `Modal`, `Sheet`, `BottomSheet`, `HoverCard` and `SearchAndFilters`;
  `trapFocus` on `Wizard`; `max` on the toast provider.
- Every story and prop now has a plain-language description, and overlay stories only
  show controls that do something.

### Changed — packaging and repository

- **`exports` uses `default` instead of `import`**, and exposes `./package.json`. The
  package is still ESM-only; this lets `require`-condition resolvers find it.
- **CI now runs on pull requests and on `main`** (`.github/workflows/ci.yaml`).
- **`tests/visual-baselines/` is no longer tracked.** Nothing compared against it and
  most of it was named for story ids that had been renamed. It remains the local,
  git-ignored output of `npm run test:visual:capture`.
- **README** component lists (Field and FilterNav were missing), stylesheet sizes and
  hook signatures corrected. The lists are now checked by a test.

### Visual baselines

Re-recorded in both brands.

---

## 2.0.0-beta.3 — One blocking gap, two smaller ones, and a dark bar nobody had seen

**A prerelease, published under the `next` dist-tag.** Nothing about
`npm install @akhil-saxena/design-system` changes for anyone: npm caret ranges
never match a prerelease, so `latest` has not moved. To try it:

```
npm install @akhil-saxena/design-system@2.0.0-beta.3
```

Each item was reproduced in a browser against `2.0.0-beta.2` — in this
package's own Storybook **and** against the consumer's own build, at six device
classes and both pointers — fixed, and re-measured. Every fix has a negative
control that was run.

### Added

**1. `Button` accepts `as`, so a control can look like a button and navigate.**

`ButtonProps` extended `ButtonHTMLAttributes<HTMLButtonElement>` and had no
`as`; `Link` has had `as?: ElementType` all along. A hero call-to-action that
navigates, or a "Download the PDF" that hands over a file, could not be built
out of `Button` at all — every consumer meeting that case either dropped to a
text link or hand-rolled the fill in app CSS.

```tsx
<Button as="a" href="/work" variant="primary" size="lg">See the work</Button>
```

Three props do not survive the element swap intact, and are handled rather than
forwarded:

- **`disabled`** — an anchor has no `disabled` attribute. React renders one, the
  browser ignores it, and the control looks disabled while staying focusable,
  clickable and navigable. That is worse than not offering `as` at all, so on
  anything that is not a native `<button>` it becomes `aria-disabled="true"`,
  the `href` is **dropped** (an anchor without one is not a link, is not
  focusable, and has no link role), `tabIndex` is pinned to `-1`, and `onClick`
  is withheld. Those four are applied after your own props, so spreading a
  wrapper's props cannot re-arm a control that reads disabled.
- **`type`** — suppressed on a non-button. The default `type="button"` exists so
  a Button cannot submit an enclosing form; on an `<a>`, `type` is the MIME type
  of the linked resource, so `"button"` there is a false claim about a file. An
  explicit `type` is dropped with it, because `ButtonProps` types it as the
  button union and none of those three values means anything on an anchor. If
  you genuinely want `<a type="…">`, use `Link`.
- **`loading`** — unchanged. `aria-busy` is a global ARIA attribute and carries
  across the swap as-is.

`primitives.css` learns the same distinction: `.ds-atom-btn:disabled` never
matched an anchor, so a disabled one painted fully opaque and accepted clicks.
It is now `:is(:disabled, [aria-disabled="true"])`, and the seven variant hover
guards are `:not(:disabled, [aria-disabled="true"])` — both shapes hold the
selectors at exactly the specificity they already had.

`.ds-atom-btn` also gained `text-decoration: none`. A `<button>` has no
underline, so nothing needed to say so until this class could land on an `<a>`:
measured, the primary CTA painted the amber fill **and** a text underline.

Measured on the consumer's own build at all six device classes and both
pointers: two `<a>` elements, filled primary and outlined secondary, 46px tall
against the 44px coarse floor, no underline, no `type` attribute, and 0px of
horizontal overflow at 344px. `astro check` on that consumer reports 0 errors.

### Fixed

**2. `AppBarVariant` promised `minimal` and nothing implemented it.**

`grep -c 'data-variant="minimal"' dist/primitives.css` returned **0**. The
component did branch on the variant — a minimal bar renders different children —
but it painted its chrome from an inline `style` object that made no
distinction, so `layout-appbar--minimal` and `layout-appbar--default` computed
the identical `rgba(255, 255, 255, 0.55)` background and the identical
`blur(14px)`. Selecting it changed nothing you could see, with no way to find
out why.

It is implemented, not removed from the union: removing it would delete working
branching and break any consumer already passing it, to fix a variant that was
three-quarters built. A minimal bar now has no surface fill and no
backdrop-filter **at rest**, and still takes the frosted treatment when you set
`scrolled` — that prop is how you say there is content underneath the bar, and a
minimal bar that stayed transparent through it would be one the reader cannot
separate from what is moving under it. Its transparent 1px bottom border stays,
because it is the `+1` in `--ds-appbar-h`'s `32 + 2×12 + 1 = 57`.

**3. A scrolled `AppBar` in dark mode painted nearly white.**

Found while fixing the above, and not previously reported by anyone.
`.dark .ds-atom-appbar[data-scrolled="true"]` has declared
`rgba(28, 25, 23, 0.92)` for as long as it has existed, and had never once
applied — the inline chrome outranked it. Measured before: a scrolled bar in
dark mode painted `rgba(255, 255, 255, 0.92)` across the top of a dark page. No
story covers dark + scrolled, so no screenshot baseline was ever going to catch
it.

Both are the same root cause. `background`, `backdrop-filter`, `border-bottom`
and `box-shadow` were assembled in JS and spread into the header's `style`
attribute, while `primitives.css` declared all four identically and could never
win. The chrome moved to the sheet; the values did not change, and light mode is
unchanged at rest and scrolled.

**4. `Link`'s `footer` and `action` underlines were invisible on a dark surface.**

Both variants inlined `textDecorationColor: "rgba(0, 0, 0, 0.25)"` — a fixed
black. On a `#0d0d0f` page that composites to `rgb(10, 10, 11)` against a
`rgb(13, 13, 15)` surface: three parts in 255, which is not an underline. Read
on the consumer's built site at all six device classes and both pointers.

Swapping the literal for a token in place would have fixed the colour and left
the mechanism intact. `primitives.css` **already** declared the right dark value
and that rule had never applied, because an inline declaration cannot be beaten
by any stylesheet rule at any specificity. So `color` and `text-decoration-color`
moved into the sheet beside the rest of the variant, at (0,2,0) — reachable from
your own stylesheet without `!important`, which is what the finding actually
asked for.

The mode difference lives in a new token, `--link-underline-quiet`
(`currentColor` at 25% in light, 40% in dark), rather than in a `.dark` rule. A
`.dark .ds-atom-link[data-variant]` override would be (0,3,0), would tie with
the hover rule and win on file order, and dark-mode hover would silently stop
deepening the underline. `currentColor` rather than `var(--ink)` so the
underline tracks whatever ink the link is painted in, including your own.

Re-measured on the consumer's rebuild, all six device classes: the underline is
its ink at 40%, composited `rgb(105, 105, 107)` against `rgb(13, 13, 15)` — a
delta of **91.6/255** where it was **3/255**.

`fontSize` and `fontWeight` stay inline. They were never the finding, nothing
competes for them, and moving type metrics would open a cascade contest this
change has no reason to have.

### Visual baselines

**All 1,019 existing baselines are byte-identical**, verified by sha256 over
every image before and after. Two were added, for the new
`Inputs/Button → AsAnchor` story.

`layout-appbar--minimal` does render differently — 70,441 pixels, 8% of the
image, at zero tolerance — but the change is low-amplitude and sits under the
suite's default per-pixel threshold, so its baseline still depicts the pre-fix
chrome. Deliberately not re-recorded: the comparator cannot tell the two apart
in either direction, so re-recording would buy no regression detection. The
computed-style spec is what holds that fix.

### Still open

`Link`'s `inline` variant, `Text`, `Eyebrow` and `Button`'s own variant fills
still set colour as inline styles (D-10, D-19, D-22). `Text` still has no lever
for the display face. `Eyebrow`, `Chip` and `StatusPill` still have no `as`
(D-6 is closed only for `Button`). `AppBar` still renders a `DefaultLogo`
placeholder when `logo` is omitted, and a `Sign in` button when a `minimal`
bar's `actions` slot is empty (D-23, and its sibling).

---

## 2.0.0-beta.2 — Five user-visible defects, each measured before and after

**A prerelease, published under the `next` dist-tag.** Nothing about
`npm install @akhil-saxena/design-system` changes for anyone: npm caret ranges
never match a prerelease, so `latest` has not moved. To try it:

```
npm install @akhil-saxena/design-system@2.0.0-beta.2
```

Every item below was reproduced in a browser against the published
`2.0.0-beta.1`, fixed, and re-measured. Five of the twenty-one findings a
consumer's Phase 5 audit raised; the other sixteen are still open.

### Fixed

**1. `AppBar` overflowed a 344px viewport, and no consumer could compress it.**

The bar's logo+nav lead, its nav group and its actions group are `<div>`s AppBar
renders itself around your slot content. They carried `display`, `align-items`
and `gap` as **inline styles**, which no stylesheet can beat at any specificity
— so a site built on this bar reported `scrollWidth` **358** against a 344px
viewport on every route, 14px of horizontal scroll with the theme toggle pushed
off the edge, and the only lever available was `!important` reaching into
internals it did not own.

They now carry `.ds-atom-appbar-lead`, `.ds-atom-appbar-nav` and
`.ds-atom-appbar-actions`, styled from `primitives.css`, and the sheet tightens
both gaps below 380px. Measured after: 0px of overflow at 344 at both pointers,
on all six routes, with 360, 375, 380, 390, 768, 841, 1024 and 1440 unchanged.
Override either gap from your own sheet, no `!important` needed:

```css
.ds-atom-appbar-nav { gap: 8px; }
```

**2. `SegmentedControl` (and `FilterNav`) missed the 44px coarse-pointer floor.**

All three sizes shipped under it — `sm` 28px, `md` 32px, `lg` 40px — because
neither of the sheet's two `@media (pointer: coarse)` blocks mentioned this
control. A `min-height: 44px` now applies to `.ds-atom-segmented-btn` under that
query, which `FilterNav`'s anchors inherit because they carry the same class.

Used height is `max(min-height, height)`, so this wins over the `[data-size]`
height rule without a specificity contest and **the drawn geometry does not
change**: at a fine pointer the three sizes still measure 28, 32 and 40.

**3. `Lightbox`'s close, prev and next rendered at 32×32px.**

A lost cascade contest, not a wrong number: the controls are `IconButton`s at
`size="md"`, so `.ds-atom-iconbtn[data-size="md"]` at (0,2,0) beat the Lightbox's
own 40px rule at (0,1,0). Measured at 390×844 coarse **and** 1440×900 fine —
32×32 in both, so it was never touch-only.

The size now sits at (0,3,0) and applies: **40×40** at a fine pointer, and
**44×44** under `(pointer: coarse)`, where these are the only affordances for
closing and navigating.

**4. `--ds-appbar-h` was unreadable by the one element it exists for, and 10px
short.**

It was declared on `.ds-atom-appbar`. Custom properties inherit to descendants,
not siblings — and the documented recipe,
`min-height: calc(100svh - var(--ds-appbar-h))`, is for a section placed *under*
the bar. Read from a sibling it resolved to the empty string and the `calc()`
fell back to `auto`.

It now lives on `:root` (as does its coarse-pointer re-declaration), and the
value is **57px**, not 47: 47 described a bar holding nothing but the 22px logo
mark, and was under-reported by every real composition including three of this
library's own stories. 57 is `32 + 2×12 + 1`, where 32px is the height of the
system's `md` controls, so the property is now the number the bar is floored at
rather than a guess. `withSearch` reports 61px from its own selector.

**Behavioural change worth knowing:** because the property is the bar's
`min-height`, a bar whose content is shorter than 32px now paints 57px where it
previously painted 47–53. Six of this library's AppBar stories moved by 4–10px.
If you were relying on the shorter bar, set the property yourself —
`:root { --ds-appbar-h: 47px }` — and the bar will follow it.

**5. `Lightbox` had no swipe-to-dismiss.**

A downward swipe did nothing: too little horizontal travel to navigate, and past
the tap slop so backdrop-close had bailed too. On a phone that left a ≤10px
backdrop tap and one button as the only ways out of a full-screen overlay.

A downward swipe of 44px or more, at least 1.5× more vertical than horizontal,
from anywhere on the overlay including the image, now closes it. It cannot
collide with swipe-to-navigate: that needs `|dx| ≥ 1.5|dy|` and this needs
`|dy| > 1.5|dx|`, and both at once would require `|dy| > 2.25|dy|`.

The handler alone was not enough. `.ds-atom-lightbox-backdrop` declared
`touch-action: pan-y`, which handed the vertical axis to the browser — measured
with real touch input, the dismiss branch plus `pan-y` still left the overlay
open. The declaration is now **`pinch-zoom`**, which claims both pan axes for the
component and hands back only the two-finger gesture. `pan-x` was measured and
rejected: it fixes the dismiss and breaks navigation. `pinch-zoom` rather than
`none` because the overlay's subject is a photograph — dispatching a real pinch
reads `visualViewport.scale` 1 under `none` and 5 under `pinch-zoom`, and the
`pan-y` this replaces already forbade it.

### Notes

- No API changed. No prop was added, removed or renamed.
- One `Lightbox` unit test was renamed: it asserted that a downward drag did
  nothing, under a title describing behaviour the component no longer has.
- 12 visual baselines were re-recorded, all `layout-appbar--*`, both brands,
  for item 4. Verified by digest over all 1,019 recorded images: exactly those
  12 changed and 1,007 are byte-identical.

---

## 2.0.0-beta.1 — The monochrome brand, and a font layer you now import yourself

**A prerelease, published under the `next` dist-tag.** Nothing about
`npm install @akhil-saxena/design-system` changes for anyone: npm caret ranges
never match a prerelease, so `^1.9.0` and `^1.11.0` keep resolving to `1.11.4`
and `latest` has not moved. To try this release, ask for it by name:

```
npm install @akhil-saxena/design-system@2.0.0-beta.1
```

It is a major because of the first item below. Read that one even if you skip
everything else — it is the only change that makes a working page look wrong,
and it does so everywhere at once rather than in one heading three weeks later.

### BREAKING — read before upgrading

**1. `tokens.css` no longer ships `@font-face`. You must import a face layer.**

`tokens.css` used to carry the `@font-face` rules for all four families —
**Inter, Archivo, JetBrains Mono and Newsreader**. Nothing was deleted: all four
are preserved, unchanged, in a new entry point. But the type tokens still *name*
those families, so a build importing only `tokens.css` now names four families
the browser has never heard of, and **every component on the page falls back to a
system font at once**.

The migration is one added line, beside wherever you already import `tokens.css`:

```js
import "@akhil-saxena/design-system/tokens.css";
import "@akhil-saxena/design-system/fonts/default.css";  // ← add this
```

Adopting the monochrome brand instead? Import `fonts/monochrome.css`, which carries
Playfair Display, DM Sans and IBM Plex Mono.

The failure is deliberately total rather than gradual. Per-family subpaths were
considered and rejected: forgetting one of those degrades a single family while
the page still looks almost right, which is far harder to notice than a page
that is obviously in the wrong font on first load. Splitting the layer took the
token layer's transitive face payload from **73 rules / 128 files / 2,174,132 B
to zero**, so a project that wants its own typeface no longer downloads four
families in order to override them.

**2. `AppShell` no longer writes its sidebar width inline, and no longer hides
the sidebar below 767px.**

- `AppShell` used to put `style="--ds-sidebar-w:240px"` on its root
  unconditionally. It now does that only when you pass `sidebarWidth`. If you
  were reading that inline style, read the computed custom property instead. The
  reason for the change is that an inline declaration cannot be overridden by a
  media query, so the width was never actually themeable.
- The `@media (max-width: 767px)` rule that hid the sidebar is gone — it bisected
  a common tablet range, and a breakpoint cannot be made configurable in CSS at
  all, because a media query cannot read a custom property. Restore the old
  posture with two declarations, which hold with or without the new banner row:

```css
@media (max-width: 672px) {
  .ds-atom-appshell { --ds-sidebar-w: 0px; }
  .ds-atom-appshell-sidebar { display: none; }
}
```

Related, and not breaking, but worth knowing: `collapsed` is now an **input**,
not only an output. Passing it pins the sidebar, and the shell no longer
overwrites a `collapsed` that the sidebar child set on itself. Precedence is
`collapsed` → the sidebar child's own `collapsed` (uncontrolled only) →
`defaultCollapsed` → the persisted value → `false`. A shell counts as controlled
on `collapsed != null` alone; it does not also require `onCollapsedChange`,
because `collapsed={isNarrow}` driven by a media query has nothing to observe.

**3. `DataGrid`'s accessible name changed, and `status` / `priority` columns no
longer render badges by themselves.**

- The grid used to announce itself as **"Job applications"**. It now defaults to
  the generic **"Data grid"**; pass `ariaLabel` for a real one. If you select the
  grid by its accessible name in a test, update the selector. `ariaLabel` was
  deliberately *not* made required: that would break every call site's compile,
  including ones already passing a good name, and a required prop can still be
  filled with `"table"`.
- A column keyed exactly `status` or `priority` used to render a job-application
  `Badge` or a priority dot automatically, triggered by the column's *name*. That
  is gone. Opt in explicitly — and it now works under any key:

```js
{ key: "state",   header: "State",   render: dataGridPresets.statusBadge }
{ key: "urgency", header: "Urgency", render: dataGridPresets.priorityDot }
```

  `render` is `(value, row) => ReactNode`, and any column may now use it.

### Added — the monochrome brand

A second brand alongside the existing cream/ink/amber identity, which is
untouched. Opt in per document:

```js
import "@akhil-saxena/design-system/tokens.css";
import "@akhil-saxena/design-system/themes/monochrome.css";
import "@akhil-saxena/design-system/fonts/monochrome.css";
```

```html
<html data-brand="monochrome">
```

Every rule in `themes/monochrome.css` is scoped to `:root[data-brand="monochrome"]`
and `:root[data-brand="monochrome"].dark`, so importing it costs nothing until the
attribute is set — which is what lets a brand switch happen without a reload. 50
properties per block, both modes. The seven `--amber*` tokens are bridged onto
monochrome's own accent ramp so a component referencing an amber token does not
leave a yellow hole in the page, and five surface tokens that previously had no
brand value are now declared.

**Monochrome is near-monochrome, and that is a correction rather than a starting
position.** Earlier drafts of this brand shipped an ochre accent on warm
neutrals. It was replaced during the beta, and the reason is measurable rather
than aesthetic, which is why it is stated here instead of being quietly
repainted:

- The ochre accent sat at **hue 32.2°**. Across the 39 photographs the brand's
  first consumer exists to display, the **30–45° band is 14.8%** of their
  chromatic pixels and 15–30° adds a further **9.4%**. The interface accent was
  living inside the second-largest colour band of the content it was supposed to
  frame, so it could neither recede nor read as distinct.
- The neutrals were the same family: `--cream` was **hue 42° at 31% saturation**
  — a beige, not a white — so the whole surface read as tinted rather than as a
  neutral holding a warm accent.

Both blocks are now true neutrals with a faint cool cast and **no channel spread
above 12**. There is no accent hue at all; a filled control is a light neutral
slab carrying dark ink, in *both* modes. `--focus` is bound to the primary ink
rather than to the accent, because a neutral accent is a mid grey and would make
a weaker indicator than the page's own text colour.

**Colour that carries meaning is untouched.** `--red` and `--green` are inherited
from the default brand exactly as before and were re-measured against the new
surfaces — 4.80–5.27 light, 8.32–10.49 dark, clear of AA on all three stops in
both modes. The line drawn here is *meaning*, not saturation: identity colour is
gone, semantic colour is not.

- **`fonts/default.css` and `fonts/monochrome.css`** — face layers, carrying
  `@font-face` and no custom properties at all.
- **New export subpaths**: `./themes/*.css`, `./fonts/*.css`, `./css/*.css` and
  per-component `./components/*`. The `.css` sits inside the wildcard on purpose
  — `"./themes/*"` would make `*` capture `monochrome.css` and resolve to
  `dist/themes/monochrome.css.css`, failing a consumer's build on that exact
  specifier. `./css/*` is kept alongside `./css/*.css` so existing extensionless
  spellings keep resolving.

### Added — components

- **`FocalPointPicker`** — pick a focal point on an image by dragging a reticle,
  with an aspect-ratio preview. Previously this was ~269 lines every consumer
  wrote for itself.
- **`FilterNav`** — `SegmentedControl`'s anchor sibling. Computationally the same
  control, rendered as real `<a href>` links, so a category filter is crawlable
  and works with JavaScript disabled. Non-navigable hrefs are rejected rather
  than rendered as a link that goes nowhere.

### Added — props and tokens

- `Modal.closable` — set `false` for a genuinely non-dismissible modal. The close
  button, the Escape handler and the backdrop path are suppressed *together*, so
  a modal cannot end up half-closable. Escape is swallowed rather than leaked to
  the layer beneath.
- `DSPortal.inline`, threaded through `Modal`, `Sheet`, `ConfirmDialog` and
  `TypeToConfirm` — see *Fixed* for what it is for.
- `AppShell.banner` / `bannerLabel` — a labelled `<section>` row between the
  topbar and main, spanning both columns, so DOM order matches visual order and
  landmark navigation agrees with tab order. `bannerLabel` defaults to `"Status"`
  because an unnamed `<section>` is not exposed as a landmark by most screen
  readers.
- `AppShell.collapsed` / `defaultCollapsed` / `onCollapsedChange` — see break 2.
- `DataGrid.density` (`cozy` | `comfortable` | `spacious`), `.selectable`,
  `.pagination`, `.ariaLabel`, and `DataGridColumn.render`. `cozy` is the 32px
  row mode, and it is genuinely reachable only once `selectable` is off.
- `Sortable.announcements` — replace what a reorder says to a screen reader, so
  it can name the item and its new position rather than an opaque index.
- `RichText.allow` — restrict which marks exist, at the extension list rather
  than in the toolbar, so a suppressed mark is unreachable by keyboard shortcut,
  by the browser's own `contenteditable` commands, and by autolink.
  `RichText.onSerializeLoss` reports content the configured output shape cannot
  carry, instead of dropping it silently.
- `Field.required` and `FieldError.tone` — a required marker, and error severity,
  on the field contract rather than reimplemented per form.
- `Lightbox` gained `srcSet`, backdrop close, swipe navigation and announcements.
- `StatusPill` takes a tone and a label, so it expresses any status rather than
  one hardcoded job-application ladder.
- `--text-4xl-plus: 52px` — a display step between the 44px and 60px rungs, the
  one size in the handoff that had no token.

### Changed

- **Text fields, selects and textareas have a visible edge in every theme,
  including the default one.** Control boundaries now come from `--wire`
  (`rgba(0,0,0,0.18)` light, `rgba(255,255,255,0.22)` dark). Under monochrome these
  controls were effectively invisible before — a 1.000:1 fill delta against the
  page with a 1.38:1 hairline. **This visibly darkens the edge of every field in
  the default theme too**, and is the most noticeable non-monochrome change here.
- **Card, Chip and Text no longer outrank your own class.** Their styling moved
  into `:where()` at specificity (0,0,0), so `.my-card { padding: 0 }` wins.
  Previously `.ds-atom-text[data-variant="body"]` weighed (0,2,0) and beat any
  single consumer class.
- **`Badge` emits `ds-atom-badge` and carries no inline styling**, so it can be
  restyled and themed like every other primitive.
- `AppBar` and `Footer` link targets are 44px at coarse pointers. Fine-pointer
  geometry is byte-identical, so nothing moves on a desktop.
- `--ds-appbar-h` and `--ds-sidebar-w` are declared at class level rather than
  inline, so a media query can drive them.
- The component count is **79**, asserted in one place instead of stated as three
  disagreeing numbers.

### Fixed

- **Monochrome's light-mode primary button filled mid grey and read as disabled.**
  The accent was held at `#8e8e97`, which measures **3.11:1** against the
  near-white page — under even the 3:1 floor a non-text control needs to be
  seen — while monochrome dark already had its accent at the ink end. `--amber`
  now aliases `--ink` in **both** blocks, so a filled control is a black slab
  with a white label in light and a white slab with a black label in dark. The
  primary button's label goes **5.98 → 18.07** and its fill **3.11 → 18.07**
  against the page. Dark is unchanged at 17.37.

  Three things had to move first, and none of them could be reached from the
  token layer — which is why the previous release was right to leave the grey
  in place rather than paper over it:

  - **`--ink-inverse` now inverts with the mode under monochrome.** It inks the
    accent fill, so it has to. It was pinned near-black in both blocks, and a
    single near-black ink on a fill that reaches the ink end measures **1.03**.
    Its two non-fill consumers moved off it: the pinned `#fef08a` highlight pins
    its own foreground, and `--amber-ink` aliases the muted ink in both blocks.
  - **The two pinned near-black chips read `--amber-vivid`.** `AppBar`'s logo
    mark and `Card`'s dark variant hardcode a background no theme can reach, so
    a foreground on them must not follow the mode — and the accent now does.
    `--amber-vivid` is the accent step a theme declares identically in both
    blocks, which is exactly that property. Both read **5.26** and **5.38** in
    both modes. This is finding G3, closed at the component.
  - **`Snackbar` accents from `--amber-vivid`.** It fills from `--ink`, so an
    accent that aliases the ink disappears into it. That collapse had *already*
    shipped in monochrome dark at exactly **1.00:1** and no gate reported it:
    axe-core returns `incomplete` with messageKey `equalRatio` rather than a
    violation for a ratio that rounds to 1.00.

- **Four rules pinned an ink onto a fill that is now free to move**, and each
  measured between 1.00 and 1.11 once it did: `SegmentedControl`'s active label
  (`#000`), `MultiSelect`'s tick (`#1f1b17`), `Checkbox`'s tick (`#1c1917`) and
  `DateRangePicker`'s selected-cell event dot (`var(--ink)`, which was already
  1.00:1 in monochrome dark for the same reason as the snackbar). All four read
  `--ink-inverse` now. **The default brand renders identically** — every literal
  replaced resolves to the value that brand already painted.

- **`Calendar` chips pinned a caller-supplied background and inherited a
  theme-controlled ink.** `ev.color` lands as an inline `background` while the
  label came from the stylesheet, so a brand whose ink moves put a near-white
  label on a mid-tone event colour — 34 readings between 2.18 and 3.60. The chip
  now pins its ink beside its background, chosen by measured ratio. Four story
  events that passed the accent *as* an event colour were dropped: the accent is
  the chip's own default fill, and passing it explicitly is what made the two
  paths indistinguishable.

- **`RichText`'s `toolbar={null}` was ignored** and rendered the default toolbar
  anyway.
- **`RichText`'s code-block syntax highlighter is now opt-in.** It sat on the
  eager path for every consumer, including one editing a single résumé bullet.
  The eager bundle drops from **139,280 B to 131,270 B gzip**, losing `lowlight`
  and `highlight.js` entirely.
- **Four overlays can now server-render, via the new `inline` prop.** `Modal`,
  `ConfirmDialog`, `TypeToConfirm` and `Sheet` each emitted **0 B** of server
  HTML, because they always portalled to `document.body`, which does not exist
  during SSR. With `inline` they emit 1,065 B, 1,902 B, 1,707 B and 1,075 B
  respectively. The default is unchanged at 0 B — portalling is still right for a
  modal over a live app; `inline` is for a dialog that must exist in the server
  payload.
- **`ConfirmDialog`'s panel was completely unstyled** — no surface, no radius, no
  shadow. It had never been painted by a stylesheet. Moving those declarations
  out of a `style` attribute and into the sheet also made the server-rendered
  dialog ~10% smaller.
- **`Tabs` omitted every inactive panel's children from server HTML**, so tab
  content was invisible to a crawler and absent before hydration. All panels now
  render (1,202 B → 1,255 B for a three-panel example); inactive ones are hidden
  presentationally.
- **`Chip` clobbered a caller's `className`** instead of merging it.
- **A keyboard drag in `Sortable` could only be released by a key.** Clicking or
  tabbing away left the drag live, so the list wedged on the first item and every
  later gesture moved that same item. Pointer-down and focus-out now release it.
  This survived 34 tests because every one of them picked up the *first* tile,
  where a wedged drag and a working one are indistinguishable.
- **A plain click on a `Sortable` tile ran a whole drag cycle**, announcing "was
  dropped over…" on every click. The pointer sensor now requires real movement
  before a drag begins.
- **`DatePicker`, `SplitButton` and `DateRangePicker` failed WCAG AA under
  monochrome in both modes**, all measuring exactly **4.402:1**. Each hardcoded
  `#1c1917` for its ink — which *is* the default brand's `--ink-inverse`, so
  monochrome could never override it. Now reading the token: **4.555:1**. Because the
  literal and the token agree in the default brand, this moved **27 monochrome nodes
  and zero default ones** — measured, not assumed.
- **Tinted `StatusPill` stages were unreadable in monochrome dark**, at **1.29:1**
  and **1.53:1**. The cause was `--amber-ink` collapsed to a single dark value
  across both modes and then used on a 10% tint. A census of all five consumers
  found none is a solid fill, so the token was wrong rather than misused, and
  fixing it repaired `Badge` and the open `DatePicker` trigger too. Now **6.31:1**
  and **5.34:1**.
- **A `RichText` `mark` was invisible in both brands** — **1.061:1** under
  monochrome and **1.006:1** in the *default* brand, which was the worse of the two
  and had never been reported, because axe declines to judge a ratio rounding to
  1.00. Now **15.55:1** and **15.03:1**.
- **Monochrome's active tab pill label was below AA**, and the dark pill track was
  translucent, so an inactive tab label's contrast depended on whatever happened
  to be behind the component.

### Per-component import subpaths — worth a look if you hydrate islands

This is the change nobody thinks to look for, and it is the one that decides how
you should import.

`./components/*` gives every component its own entry point:

```js
import { Chip } from "@akhil-saxena/design-system/components/Chip";
```

Measured through a real Astro + Rolldown build, a client island importing one
component went from the barrel's **570,555 B raw / 176,922 B gzip / 99 modules**
at 1.11.4 to **1,620 B raw / 785 B gzip / 2 modules** — 352× smaller raw, 225×
smaller gzip. At 1.11.4 that island shipped ProseMirror, Tiptap, lowlight,
highlight.js, dnd-kit and 43 Lucide icons in order to render a chip.

**The barrel is unchanged and still correct** for server-rendered pages and for
admin code that uses many components — and it improved substantially here too,
because splitting across 84 entry points turned it into re-exports a bundler can
resolve individually. Use the subpath when the import crosses into a hydrated
client island; use the barrel everywhere else.

Per-component stylesheets under `./css/*` now declare the sibling sheets their
component actually renders, derived from the import graph rather than written by
hand — `datagrid` needs `iconbutton` without importing it, so a hand-written list
shipped an unstyled pager.

### Testing

- **Visual baselines are recorded per brand.** Every story is captured under both
  the default brand and monochrome, in both modes — 1,019 baselines — so a monochrome
  token cannot pass a numeric contrast assertion while looking wrong. The suite
  is one test per brand, so a failure names the brand.
- Monochrome has bidirectional token-exhaustiveness gates with a parse floor, 54
  three-surface contrast ratios, and a font-family-to-face agreement check.
- `test:a11y` can sweep either brand: `DS_BRAND=monochrome npm run test:a11y`. The
  default remains the default brand.

### Known issues in this beta

These are why it is a beta. Every figure below was measured in a browser with the
brand asserted at the probed element, not read off a linter.

**Monochrome's accessibility sweep is now clean, and the honest number is still
larger than the gate reports.**

`DS_BRAND=monochrome npm run test:a11y` passes **508 / 508** across 84 suites,
matching the default brand. It failed **11 stories** earlier in this beta, and
those 11 are gone by construction rather than by repair — every one of them
involved the retired ochre `#b0722a`, so removing the accent hue dissolved both
root causes at once:

- *A pale amber flattening onto a mid-tone ochre* (4 stories, `AlertBanner` and
  `DateRangePicker`). `--amber-l` is a pale tint again, so the warning banner's
  hardcoded description ink goes from **1.92:1 to 6.03:1** and its title from
  **3.82:1 to 11.98:1**.
- *The accent used as text on a pinned near-black surface* (7 stories, `AppBar`
  and `Card`). The monochrome accent is light in both modes, so it reads
  **5.26:1** light / **15.27:1** dark on AppBar's pinned `#1c1c1a` chip and
  **5.38:1** / **15.64:1** on Card's pinned `#1c1917`, against 4.30 and 4.40
  before.

Verified by running the sweep, not by reasoning, and with a negative control:
restoring the previous theme file reproduces exactly **11 failed / 497 passed**
in the same four suites.

**Three things a clean sweep does not cover.** Each is a literal a component
hardcodes, which no theme can reach — the same shape of defect as the amber
focus ring fixed earlier in this beta, and worth stating rather than leaving for
someone to find:

1. **`--amber` painted as small text still fails AA in light mode**, at
   **3.11 / 3.25 / 2.96** on page / paper / panel. Five rules do it, the most
   visible being `.ds-atom-table-sort-indicator`. This is not a regression — the
   ochre it replaces measured 3.52 / 3.78 / 3.28 and also failed — and it is not
   fixable from the token layer: making the accent dark enough to be AA text on a
   near-white page would put it below AA on the pinned near-black chips above,
   and the two constraints have no overlapping solution. The theme documents the
   accent as a fill, never text; these five rules are the ones that disagree.
2. **`.ds-atom-btn[data-variant="primary"]:hover` hardcodes `color: #fff`** over
   `var(--amber-d)`. In monochrome dark that pairing reads **2.98:1**, essentially
   unchanged from the 3.01:1 it measured before. The default brand has the same
   defect more severely, at **1.62:1**, because its own dark `--amber-d` is
   brighter still. The fix is a one-line dark-mode override in `primitives.css`
   and belongs to the component, not the theme.
3. **Warning-tone surfaces keep an amber wash in dark mode.** `AlertBanner`,
   `Toast` and `DateRangePicker` override to `rgba(245, 158, 11, …)` literals
   under `.dark`, which monochrome cannot reach. They remain legible — the ink over
   them clears AA on every surface stop — but monochrome dark is not strictly
   monochrome for those three components.

**The gate under-reports, and this is the part worth reading.** Four separate blind
spots mean a green `test:a11y` is weaker evidence than it looks:

1. `checkA11y` is scoped to `#storybook-root`, so anything portaled to
   `document.body` is invisible — `Toast`'s own log prints *"Found 1 a11y
   violations"* and then prints **PASS**.
2. Backgrounds painted by a `::before` return `incomplete` rather than
   `violation`, and the gate does not fail on `incomplete`.
3. axe refuses to judge a ratio that rounds to 1.00, returning `equalRatio`. That
   is how a **1.006:1** failure in the *default* brand stayed green.
4. Two shipped states are rendered by no story at all, so nothing can measure
   them.

Measured with those holes closed, **21 further stories (28 nodes)** sit below AA
that the gate never fails on, plus an undecidable tail of up to 18 more. So the
pre-release total was **46–64 stories, not 25**. Fixing the scoping is deliberately
not in this beta: it would turn a green gate red across a surface nobody has
triaged yet, and that is a choice to make in daylight rather than in a release.

**`npm run test:a11y` does not cover monochrome unless you ask it to.** The brand
global defaults to `default` and no story overrides it, so an unqualified green run
says nothing about monochrome. Use `DS_BRAND=monochrome`.

## 1.11.4 — Invisible tracks, and a visual suite that was hiding failures

### Fixed

- **Slider and progress tracks, and the skeleton placeholder, were invisible.**
  All three were painted with `--cream-2` — the *raised* surface token — which
  sits **1.06:1** against the page in both themes. A slider showed no groove, and
  a skeleton showed nothing at all. They now use a new `--track` token, which is
  translucent ink rather than an opaque surface so it holds the same contrast on
  the page, on a card, and on any panel between: 1.45:1 light, 1.76:1 dark.
  Dark mode previously had ad-hoc per-component overrides that disagreed with
  each other (progress `0.2`, skeleton `0.06`, slider none); those are gone.
- **A disabled slider was a muddy brown smear.** `opacity: 0.5` on the track,
  fill and thumb — the last of the opacity-dimming cases in the system.
  Multiplying with the track's own alpha dropped the groove below 1.3:1 and faded
  the amber fill into an indeterminate colour instead of reading as inactive.
  Replaced with an explicit `--fill-disabled`, which cannot be `--ink-5` in dark:
  that token is *darker* than the track composites to, so the fill would vanish
  into the groove.

### Fixed — test infrastructure

- **The visual suite was silently checking only part of itself.** It is a single
  test looping over every story with a hard assertion, so the first mismatch
  aborted the run and every story after it went unchecked. Five stories rendered
  from the real clock (`DatePicker`/`DateRangePicker` `disablePast`,
  `RelativeTime`), so a date rollover reliably triggered that abort. The clock is
  now frozen for the suite, and the assertion is `expect.soft`, so one mismatch
  can never hide another.
- `--track` and `--fill-disabled` have token-level contrast guards. The first
  version of that check passed regardless of the token's value, because the
  compositing helper parsed `#f4f4f4` by harvesting its hex digits as channel
  numbers; caught by reverting the token and watching the test still pass.

## 1.11.3 — Visual defects the test suite could not see

Every check was passing while two components rendered visibly wrong. The
screenshot baselines only prove nothing *changed*, and both defects were
recorded into the baseline when it was first taken, so they compared clean for
as long as they existed. Unit tests assert behaviour and axe assesses
accessibility; neither looks at paint. Two rendered-output audits now close that
gap, and they found three more defects than were reported.

### Fixed

- **CommandPalette rows rendered with the browser's default button chrome** — a
  2px outset black border, a grey fill and shrink-to-fit width instead of flush
  full-width rows. The rule was written when the row was a `<div>`; it later
  became a `<button>` so `role="option"` sat on a genuinely focusable element,
  and the UA styles were never reset.
- **`Link as="button"` had the same defect**, so the same link looked like two
  different controls depending on which element it rendered. This also affected
  Breadcrumbs, which composes Link.
- **FileInput's dropzone rendered in 13px Arial.** It is a `<button>`, and a
  button does not inherit `font` — the one component in the system that was off
  the type scale entirely. Same root cause as the two above.
- **ColorPicker's swatch floated ~7px above the fields beside it.** The HEX and
  ALPHA fields carry a label above the input, so each column is taller than its
  input; centring aligned the swatch to the column rather than to the inputs.
  The row now aligns to the end, and the swatch matches the field height.
- **Timeline's clickable event had no visible focus indicator.** The trigger uses
  `display: contents` so its children flow into the parent grid, which leaves the
  button with no box for an outline to paint on. The ring moves to the child.
- **Four targets below the WCAG 2.5.8 minimum** — carousel dot (8×8), chip
  dismiss (10×10), multiselect chip dismiss (14×12), rating star (18×18). Each
  now has a 24×24 hit area from a centred pseudo-element, so the painted size is
  unchanged: no visual baseline moved.

### Testing

- `control-chrome.spec.ts` fails any control rendering with UA form chrome,
  detected by both the outset border and the UA font. The border check alone
  missed FileInput.
- `polish-audit.spec.ts` sweeps every story for zero-size interactive elements,
  sub-24px targets and text the same colour as its background.

## 1.11.2 — Table's grid contract, broken Overview links, loading states

### Fixed

- **Eight broken links on the Overview page**, not the one that was reported.
  Each component tile derives its href as `${categoryId}-${name}--docs`, which is
  only correct while the story exists, sits under the matching title prefix, and
  carries the `autodocs` tag that generates a `--docs` entry. Nothing enforced
  any of that, and a wrong link fails silently until someone clicks it.
  ActionSheet, FileInput, InlineAddRow, InlineEditField, Sortable and SplitHero
  had stories but no `autodocs` tag; Card and StickyNote had been relocated to
  the Surfaces category in an earlier release without the Overview being
  updated, so both tiles 404'd. `overview-links.test.ts` now validates every
  link against the built Storybook index.
- **Table declared `role="grid"` and implemented none of the grid keyboard
  contract.** `multiSelectable` promotes the table to `grid` — it must, since
  `aria-multiselectable` is invalid on a plain `table` role — but arrow keys did
  nothing and every focusable cell was its own tab stop. `useGridNavigation`
  gives it one tab stop with arrow, Home/End and Ctrl+Home/End navigation, and
  treats header and body as one continuous grid so ArrowUp from the first row
  reaches the column header. It reads the DOM rather than a data model, because
  `Table` is compositional and has no row array to index — which also means
  colspans, conditional columns and filtered rows need no special handling.
  Gated on `multiSelectable`, so a plain table stays static content where arrow
  keys belong to the screen reader's reading cursor.
- **SegmentedControl and InfiniteList showed as "…Inner" in React DevTools.**
  `forwardRef` inherits its render function's name, which was the internal one.

### Added

- `loading` on Autocomplete and DataGrid, and `Table.StateRow` for the
  compositional table — completing the set started in 1.11.0. `Table` itself
  cannot take a `loading` prop, since the consumer owns the body, so the state
  row is a compound member that spans the row and announces politely.

## 1.11.1 — Completing the validation work 1.11.0 overclaimed

### Fixed

- **1.11.0 said validation was added to "every form control". It was not.** Six
  controls got it; seven did not — Autocomplete, ColorInput, NumberStepper,
  FileInput, DatePicker, SegmentedControl and StarRating still had no `error`
  prop when that release shipped. All seven now have it, and
  `field-contract.test.tsx` exercises all **fifteen** controls rather than the
  eight it covered before, so the claim is now enforced instead of asserted.
- **Autocomplete's `aria-invalid` never reached the DOM.** It was passed to the
  inner TextInput as an attribute, but TextInput builds its own `aria-invalid`
  *after* spreading `...rest`, so the value was silently overridden. It now
  passes `error`, which TextInput folds into that computation.

### Testing

- Panel refs on HoverCard, ActionSheet, CommandPalette, InlineConfirm and
  SearchAndFilters were shipped in 1.11.0 but never asserted — a broken compose
  in any of them would not have been caught. Now covered. Writing the test
  surfaced that HoverCard has no `open` prop at all (it opens on hover), so the
  original assertion would have been vacuous.
- The drag-responsiveness fixes live entirely in CSS, and jsdom applies no
  stylesheet — so the `data-dragging` test proved the hook fired, not that the
  transition was suppressed, and the visual suite captures static screenshots
  which cannot catch a timing property either. `drag-transition.test.ts` now
  asserts the rules themselves.

## 1.11.0 — Validation across every form control, calendar keyboard navigation, drag responsiveness

### Added — validation

- **`Field` and `useField`, and an `error` state on every form control.** Only
  TextInput and Textarea could show a validation message; the other twelve
  controls had no `error` prop at all, so a validated form had to hand-roll the
  affordance per control, differently each time. Select, MultiSelect, Checkbox,
  Toggle, RangeSlider and RadioGroup now take `error` / `errorMessage` / `hint`
  (and `label`, where they had none), and TextInput and Textarea were migrated
  onto the same primitive rather than keeping their hand-rolled copies.

  The message is wired to `aria-describedby`, carries `role="alert"` so it is
  announced when it appears rather than sitting silently in the DOM, and sets
  `aria-invalid` on the control — styling alone conveys nothing to a screen
  reader. An `aria-describedby` the consumer already passed is preserved rather
  than replaced. A control with no label, hint or message emits no wrapper, so
  nothing is inserted into existing layouts.

  A radio group gets a `<fieldset>`/`<legend>` instead of `<label for>`, since
  `for` may only point at a labelable element and a group has no single control
  to point at. `src/field-contract.test.tsx` checks all of this identically
  across every control, because the failure mode here is drift.
- **`loading` on Select and MultiSelect.** An async list that had not arrived
  rendered "No results" — telling the user their query matched nothing when in
  fact nothing had been fetched. The loading row is an `aria-live` region, since
  the listbox is never focused (activedescendant pattern) and nothing else would
  announce the change.

### Fixed — accessibility

- **Popover rendered `role="dialog"` with no way to name it.** A dialog without
  an accessible name is a *serious* `aria-dialog-name` violation, and Popover
  exposed no `ariaLabel`, so every consumer produced one — it surfaced on the
  three Coachmark stories. Popover now takes `ariaLabel`/`ariaLabelledBy` and
  Coachmark passes its title. Storybook's a11y addon now reports zero warnings,
  where it had reported this on every run.


### Added

- **Arrow-key navigation for calendar grids** (`useDateGrid`, exported from
  `@akhil-saxena/design-system/hooks`). Calendar and DatePicker render every day
  as a focusable `<button role="gridcell">`, which made each month grid *42 tab
  stops*: reaching the end of a month took forty keystrokes, and so did tabbing
  past the calendar to the next control. Both now follow the WAI-ARIA APG
  date-grid pattern — one tab stop, with `ArrowLeft/Right` moving a day,
  `ArrowUp/Down` a week, `Home`/`End` to the week's edges, and `PageUp`/`PageDown`
  a month (a year with `Shift`). Movement is computed on dates rather than DOM
  nodes, so crossing a month boundary pages the view instead of dead-ending.
- **`ref` on `FileInput` and `Autocomplete`.** Both wrap a real `<input>` that was
  previously unreachable, so neither could be registered with a form library or
  reset programmatically. `Autocomplete` takes `ref` as an ordinary prop rather
  than via `forwardRef`, which would erase its generic parameter.
- `data-testid="colorpicker-swatch"`, matching the existing `-hex` and `-alpha`
  hooks. The swatch is the only element painting the committed colour unblended,
  and it had no way to be queried.
- **`ref` on the overlay panels and the remaining composites** — Modal, Sheet,
  BottomSheet, Popover, HoverCard, Lightbox, ActionSheet, CommandPalette,
  ConfirmDialog, StarRating, ColorPicker, Wizard, InlineConfirm and
  SearchAndFilters. Each already kept an *internal* callback ref on that same
  node (the focus trap and the positioning code need the live element), so the
  consumer ref is composed with it rather than replacing it — a test asserts
  focus is still trapped, because a ref that displaced the internal one would
  leave every overlay working and only the consumer's ref silently null. A panel
  ref is `null` while its overlay is closed, since the panel is not mounted; that
  is documented on each prop.
- **`className`, `style`, `ref` and arbitrary `data-*` on the chart primitives.**
  MiniBar, MiniDonut and Sparkline accepted *none* of these, so a consumer could
  not attach a test hook, restyle them, measure them, or observe them for
  visibility — while RollingNumber and StatCard, the same category of component,
  always could. RollingNumber and StatCard had the subtler version of the same
  gap: they took `className` and `style` but dropped every other prop silently,
  so a `data-testid` on either simply vanished. All five now forward a ref and
  spread the rest onto their root. Pinned in `test-hooks.test.tsx`.

### Fixed

- **FileInput ignored the same file chosen twice.** A file input only fires
  `change` when its value differs, and the control never cleared itself — so
  removing an upload and re-adding the same file did nothing at all, as did
  retrying a file that had just been rejected by validation. The value is now
  reset after every pick.
- **ColorPicker diverged from a controlled parent that rejected a change.** The
  committed colour was copied into local state and re-synced only when `value`
  itself changed, so a parent that clamped or vetoed a change — handing back the
  value it already held — produced no sync, and the swatch went on displaying a
  colour the parent had refused. The colour is now derived from `value` when
  controlled, which makes the divergence unrepresentable.
- **The RangeSlider fill lagged behind the thumb during a drag.** The thumb is
  positioned with no transition, but the fill animated its width over 150ms — so
  for the whole drag the amber fill visibly trailed the white knob. The glide is
  still wanted when the value changes discretely (arrow keys, a programmatic set),
  so it is now suppressed only while the pointer is down, via `data-dragging` —
  the same mechanism BottomSheet already used for its swipe. `pointercancel` and
  `lostpointercapture` clear the flag, so a drag interrupted by a scroll gesture
  cannot strand it on.
- **ProgressBar eased its fill over half a second.** A progress value is normally
  updated continuously — an upload, a step count, a slider-driven demo — so 500ms
  of easing left the bar permanently that far behind the number next to it. Now
  200ms, which still smooths a jumpy series without reading as lag.
- **Wizard became permanently unfinishable when its step list shrank.** `current`
  was never bounded by `steps`, and wizard steps are commonly conditional — a
  branch drops out once an earlier answer rules it out. Once the array shrank past
  the active index, `current === steps.length - 1` was false forever: the primary
  button read "Next" permanently, `onComplete` was unreachable, and every further
  click pushed `current` further past the end. An empty `steps` array (reachable
  while steps load or filter) behaved the same way. The index is now clamped.
- **MiniBar rendered `height: NaN%` for an all-zero series.** The bar height was
  `value / Math.max(...data)`, so a series of all zeros — which is simply what "no
  sales yet this week" looks like — divided by zero, and an empty series made the
  max `-Infinity`. Negative data drew inverted bars. All three are now clamped.
- **MiniDonut announced "NaN percent" to screen readers when `max={0}`.** The
  NaN reached both `strokeDashoffset` (the arc vanished) and the default
  `aria-label`. A negative `value` drove the offset past the circumference and
  drew the arc backwards. Both clamped, matching ProgressBar's existing guard.
- **Portaled overlays rendered light inside a scoped dark container.** `DSPortal`
  moves content to `document.body`, escaping any ancestor `.dark`, so each overlay
  re-detects the theme — and all four had drifted apart: Sheet and BottomSheet
  checked `<html>` only and so missed a scoped `.dark` wrapper (the pattern
  Storybook docs pages use), Popover checked only the anchor's ancestors, and
  HoverCard alone checked both. Two of the four also read `document` without an
  SSR guard. Consolidated into one `isDarkContext()` helper.

### Fixed

- **ColorInput: typing a colour did not move the swatch.** The field validated
  against `/^#[0-9a-fA-F]{6}$/`, so the two most natural ways to enter a colour —
  pasting `ff0000` without the hash, and CSS shorthand `#f00` — were silently
  ignored: no swatch change, no `onChange`, no error, no explanation. Input is now
  normalised rather than rejected (`normalizeHex`), covering hash-less, 3-digit,
  4/8-digit-with-alpha, uppercase and padded input. ColorPicker's hex field had
  the same validator and the same bug.
- **ColorInput and ColorPicker rendered unstyled fields.** Both applied
  `className="ds-input"` / `"ds-input-wrap"` — classes that exist nowhere in the
  stylesheet; the real ones are `.ds-atom-input` / `.ds-atom-input-wrap`. The
  fields had no border, height, background or focus ring at all.
- A test now asserts that every `ds-*` class a component references actually
  exists, so a typo like that cannot ship silently again.

### Changed — composition

Complex components are now built from the design system's own primitives instead
of raw HTML. A hand-rolled control silently opts out of everything the primitive
guarantees, and the failure is invisible until someone looks closely.

- **`TextInput` now backs every text field in the library** — CommandPalette's
  search, Select's option filter, Autocomplete's combobox, DatePicker's time
  fields, RichText's link popover, InlineAddRow, ColorInput and ColorPicker.
- Prerequisite for that: **TextInput's base styles moved from inline objects into
  `primitives.css`**. Inline styles outrank every class rule, so while they lived
  on the component no composing component could restyle a field — which is why
  `.ds-atom-cmd-input` had been silently doing nothing.
- **`Link` replaces bare `<a href>`** in Breadcrumbs and Footer.
- **`Kbd` now backs TextInput's `kbd` affix**, which previously re-implemented
  Kbd's styling inline.

### Added

- **`IconButton`** — square icon-only action button, for close/dismiss/prev/next.
  Seventeen hand-rolled versions existed across ten components, each re-deriving
  the accessible name, focus ring and disabled state. `label` is a **required**
  prop rather than an optional `aria-label`: an icon-only control with no
  accessible name is the most common defect of its kind, and a required prop
  makes it unconstructable. Adopted across Lightbox, Toast, Snackbar,
  AlertBanner, Carousel, Pagination, Calendar, DatePicker and NumberStepper,
  each keeping its own class so the visual treatment is unchanged.
- `ColorInput` gains `hint` and forwards `data-testid` (including a
  `-swatch` hook, since the swatch is `aria-hidden` and has no queryable name).

### Tests

- `primitive-composition.test.ts` enforces the composition rules above, with a
  documented allowlist of the primitives that legitimately own a native control
  (TextInput, Textarea, Checkbox, Radio, Toggle, RangeSlider, NumberStepper and
  FileInput — a visually-hidden `<input type=file>` is the only way to open the
  OS file picker).
- `test-hooks.test.tsx` pins `data-*` passthrough as a contract — the kind of
  thing a refactor breaks silently, since the component still renders correctly
  and only the consumer's suite fails.

## 1.10.0 — Production-hardening pass

A systematic audit and remediation pass. No component was removed and no
published API was broken; the visible changes are the focus ring and a handful of
status colours, all driven by measured contrast failures.

### Fixed — visible

- **Focus indicator now meets WCAG 1.4.11.** `--focus` was the brand `--amber`
  (#f59e0b), which measures **2.09:1** on `--cream` against a required 3:1 — the
  system's focus ring was not a compliant indicator anywhere in light mode. It is
  now keyed to `--amber-d`: 4.57–5.02:1 across the light surface ramp, 9.9–11.4:1
  in dark. **Focus rings therefore render a deeper amber than before.** Override
  `--focus` to restyle every focus state in the library at once.
- **28 font declarations were being dropped by the browser.** A wave of components
  (SegmentedControl → RichText, including Tabs, Table, Calendar, Timeline) was
  authored against `--font-body` / `--font-display` / `--font-mono`, which the
  token layer never defined — it defines `--font` / `--display` / `--mono`. 28 of
  31 had no fallback, so the declarations were invalid at computed-value time and
  the text silently inherited the body font. Every "monospace" data cell in the
  system was rendering in Inter. `--font-*` is now the canonical vocabulary, with
  the short names kept as aliases.
- **Dark-mode muted text failed AA.** `--ink-4` was used as a text colour in ~28
  places and measured **1.96:1** in dark mode — invisible in review because light
  mode had `--ink-4` and `--ink-3` set to the identical value, so the bug existed
  in only one theme. `--ink-4` is now an explicit alias of `--ink-3`, and dark
  `--ink-3` was raised to #919191 (was 3.44:1).
- **Avatar palette.** Three of six default swatches failed AA for their white
  initials (amber 3.19:1, green 3.30:1, sky 4.10:1). Since the swatch is chosen by
  hashing the user's name, whether a given user's initials were legible was
  effectively random. Darkened to the nearest compliant shade of the same hue.
- **Three components used *surface* tokens as text colours**, so they inverted
  with the theme while their pair did not: OAuthButton `dark` (1.19:1 in dark
  mode), AppBar's logo chip (1.83:1 in dark), FormValidation's strength label
  (2.05:1, using a `--*-vivid` token the token layer documents as never-for-text).

### Fixed — behaviour

- **Overlays rendered behind each other.** z-index was unscaled (0, 10, 60, 100,
  1000, 1500, 9999): ActionSheet at 61 and Popover at 100 sat *below* Modal at
  1000, so either one opened from inside a dialog was invisible. Added a `--z-*`
  layering scale.
- **Modal, ConfirmDialog and BottomSheet never locked body scroll**, and
  ActionSheet's version cleared `overflow` outright — unlocking the page beneath a
  still-open Modal. Replaced five divergent copies with a reference-counted
  `useScrollLock`.
- **One Escape press closed every open overlay.** Fifteen components each
  installed their own document keydown listener. `useDismiss` keeps a layer stack
  so only the topmost responds.
- **ActionSheet declared `role="menu"` with no keyboard support** — no arrow keys,
  Home or End. The role promised an interaction model the component did not
  implement. Now follows the WAI-ARIA menu pattern, and skips disabled items.
- **DatePicker's ARIA grid was invalid**: `role="grid"` containing
  `role="gridcell"` with no `role="row"` between. DateRangePicker composes it, so
  both were affected.
- **Select and MultiSelect were unnameable.** Their triggers carry
  `role="combobox"`, which is `nameFrom: author`, and neither component had any
  naming prop. Added `ariaLabel` / `ariaLabelledBy`.
- **Avatar's accessible name never reached assistive tech** — `aria-label` sat on a
  bare `<div>`, whose `generic` role does not support naming, so screen readers
  read the initials instead ("Akhil Saxena" announced as "A S"). Presence is now
  part of the name rather than `aria-hidden`.
- **RichText's editable surface and NumberStepper's input were unnamed**, for the
  same reason — the label was on a role-less wrapper.
- **`prefers-reduced-motion` was almost entirely unimplemented**: 20 keyframes and
  ~74 transition rules with 2 guards. Worse, Button's inline `transition: all
  .15s` overrode both the stylesheet's transition *and* its reduced-motion block.
  Added a system-wide guard, with loading indicators deliberately exempt.
- **The package could not be used from a React Server Component.** `use client`
  did not survive the build at all (esbuild strips module directives; tsup's
  `treeshake` runs rollup, which strips them again), so all 46 stateful components
  were undeclared client components.
- Carousel's dot-nav button had no `type`, so changing slide submitted any
  enclosing form. Three Modal stories still used a ConfirmDialog API deleted in
  Phase 18. ColorPicker's "HEX"/"ALPHA" labels were never associated with their
  fields.

### Added

- `useScrollLock(active)` — reference-counted body scroll lock, safe to nest.
- `useDismiss(active, onDismiss, { modal })` — topmost-only Escape handling.
- `--z-*` layering scale, `--scrim` / `--scrim-strong`, `--focus-ring-soft`,
  `--error-ring`, `--wire`, `--ink-inverse`, `--green-ink` / `--red-ink`
  (on-tint text colours; `--amber-ink` already existed), light-mode
  `--rule-strong`.
- `.ds-visually-hidden` utility. Checkbox/Radio/Toggle previously each inlined the
  deprecated `clip: rect(0,0,0,0)` recipe.
- `Badge` gains the semantic status tones `info` / `success` / `warning` / `error`,
  matching AlertBanner and Toast. The README's own first example used
  `tone="amber"`, which was never a valid `BadgeTone`.
- `Snackbar` tones widened to `info` / `warning` for parity with Toast and
  AlertBanner.
- `ConfirmDialog` accepts `tone="warning"`; the original `"warn"` spelling still
  works and resolves identically.
- `Calendar` gains `nowOverride` so its clock-derived rendering is testable.

### Changed — API (deprecations, no removals)

Every rename below keeps the old spelling working, so no consumer breaks. The old
names are marked `@deprecated` and resolve to the new ones at runtime.

- **Heading / Text / Eyebrow tones are semantic.** They exposed three *different
  subsets of raw token names* — `HeadingTone` had `ink | ink-2 | ink-3 | amber`,
  `TextTone` added `ink-4 | red | green`, `EyebrowTone` had only three. That
  leaked the internal ramp into the public API (so the ramp could never be
  renamed), and `ink-4` was an alias of `ink-3`, meaning two spellings for one
  colour. All three now share one vocabulary:
  `primary | secondary | muted | accent | danger | success`. The raw names still
  work — see `src/foundation/tone.ts`.
- **`Card`'s two style axes are untangled.** `variant` and `tone` both accepted
  `amber` while rendering *differently* (gradient vs flat wash); `tone="cream-2"`
  leaked a token name; `tone="flat"` was a border style, not a tone. `tone` is
  replaced by `surface`: `amber → tint`, `cream-2 → subtle`, `flat → outline`.
  Renderings are unchanged.
- **`Card`'s `hover` is a boolean.** It was a single-member union (`"elevate"`)
  used as one. The string still works.
- **`ActionSheet` takes `ariaLabel`.** 26 components spell this prop `ariaLabel`
  and 3 spelled it `"aria-label"`; the majority now wins. The old spelling is
  still accepted.
- **Card and StickyNote moved from `overlays/` to a new `surfaces/` category.**
  Neither is an overlay. `exports` has no `./overlays/*` subpath, so this is
  internal only — imports from the package root are unaffected.

### Added — API

- **`TextInput` and `Textarea` take `label`, `hint` and `errorMessage`.**
  Neither had a label prop, so every consumer hand-wired `<label htmlFor>` + `id`
  — and the ones that forgot shipped an unnamed field. The system's own SplitHero
  showcase passed `label="Email"`, which React silently dropped onto the DOM,
  leaving both sign-in fields unnamed. `errorMessage` implies `error`, and both
  components now set `aria-invalid` (previously only `data-error`, which is
  styling-only and invisible to assistive tech).
- **`BottomSheet` takes `description`**, auto-wired to `aria-describedby`, for
  parity with Modal and Sheet. Its Storybook argTypes had documented this prop
  for some time; it did not exist.
- **`useDismiss(active, onDismiss, { modal })`** — Escape closes only the topmost
  layer. Fifteen components each installed their own document keydown listener, so
  a single Escape closed *every* open layer: press it in a ConfirmDialog raised
  from a Sheet and both vanished. Eleven overlays now share the primitive; the
  four remaining Escape handlers are field-level "cancel this edit" handlers on
  inputs, which correctly stay out of the layer stack.
- **Per-component stylesheets.** `@akhil-saxena/design-system/css/<component>`
  plus a 4.7KB `css/base`, so a Button-only consumer ships ~8KB instead of 165KB.
  Generated from `primitives.css` at build time — a test asserts the split
  round-trips byte-for-byte, so the granular and whole-sheet paths cannot diverge.
  `primitives.css` is unchanged and remains the default.

### Fixed — more contrast

- **`Button` now resolves type, radius and weight through the token scales.** It
  was the least token-compliant component in the system despite being the
  flagship: `fontSize` 10/11/12/13 and `borderRadius` 5/7/9, none on `--text-*` or
  `--radius-*`, so it could not be re-themed by overriding a token. The nearest
  scale steps move each value by at most 0.5px (type) and 1px (radius). `padding`
  and `gap` deliberately stay in px — 7/14 and 6 are off the 4px grid and snapping
  them would change button height visibly.
- **Calendar's out-of-month days failed AA at 2.08:1.** The dimming came from
  `opacity: 0.5`, which silently destroyed the contrast of an otherwise-compliant
  colour: `--ink-3` (5.6:1) composited at 50% renders as `#b4b1ae`. These cells
  are interactive buttons, so WCAG's inactive-component exemption does not apply.
- **Calendar event chips using `--purple-vivid` failed at 4.13:1** — andwhite
  text on it only reaches 4.23:1, so neither direction passes. Chips must use the
  text-tuned siblings; `CalendarEvent.color` now documents that.
- **`Snackbar` tones widened** to `info | warning` for parity with Toast and
  AlertBanner.

### Removed

- `src/_tokens.ts` — 40 lines of dead code with zero imports, encoding a sixth
  contradictory focus ring and glass values with no dark-mode handling.

### Tooling

- `npm run typecheck` now covers the 179 test and story files that `tsconfig.json`
  excluded. This surfaced **104 type errors across 36 files**, all fixed.
- axe-core runs over every story (`npm run test:a11y`). Violations went from
  **105 to 27 (-74%)**, with every structural ARIA bug resolved.
- Coverage thresholds enforced as a ratchet; `npm run test:coverage`.
- Visual-regression suite made deterministic. It had never been stable — no
  animation freezing, 11 live network image fetches, and clock-derived rendering
  meant each re-record produced a different flaky story.
- Token-layer guardrail tests: no dark-only tokens, no undefined `var()`
  references, all focus states routed through tokens, no bare z-index, and
  computed WCAG ratios for the ink ramp and focus ring.
- Re-enabled the Biome rules that were switched off (`useExhaustiveDependencies`,
  `useButtonType`, `noLabelWithoutControl`, `noExplicitAny`).

---

## 1.0.0 — Wave 7: Layout Shell, Patterns, Interaction + Illustrations

### New primitives (DS-71 through DS-81)

#### Layout Shell

- **AppShell** (`DS-71`) — CSS Grid layout shell; sidebar collapsible to 48px icon rail; localStorage persistence (opt-out via `storageKey={null}`); props-based slots: `sidebar`, `topbar`, `main`, `footer`. Controlled + uncontrolled collapsed state via `collapsed` / `defaultCollapsed`.
- **AppBar** (`DS-72`) — Standalone topbar primitive; 4 variants (`minimal` / `withSearch` / `default` / `centered`); scrolled blur/shadow effect via IntersectionObserver sentinel; slots for logo, center content, and actions.
- **Footer** (`DS-73`) — `compact` (1-line copyright) and `expanded` (4-column link grid) variants; accepts typed `FooterColumn[]` for expanded layout.

#### Patterns

- **Wizard** (`DS-74`) — Multi-step form scaffold; `horizontal` + `vertical` stepper layout; ProgressBar integration for completion percentage; per-step `validate()` async gate; `useFocusTrap` boundary wraps the active step; `WizardStep` compound member.
- **FormValidation** (`DS-75`) — Three composable helpers: `PasswordStrength` (4-segment animated score bar, zxcvbn-compatible strength 0-4 prop), `FieldError` (accessible `role="alert"` inline error), `FormErrorSummary` (linked error list, scrolls to first error on mount).
- **Coachmark** (`DS-76`) — First-run contextual hint anchored to a target element via Popover; dismissible via close button or click-outside; `storageKey` prop persists dismiss in localStorage; optional step counter dots for multi-step tours.

#### Interaction

- **InlineEdit** (`DS-77`) — Click-to-edit `text` or `textarea`; optimistic save with `onSave` async callback; error recovery (restores original value on rejection); Escape-to-cancel; `aria-label` for the trigger.
- **SearchAndFilters** (`DS-78`) — Search input with debounce + DSDropdown suggestion list; Chip filter tokens with clear-per-chip and clear-all; controlled `filters` + `onFiltersChange`; `suggestions` prop for autocomplete options; fully keyboard navigable.
- **Presence** (`DS-79`) — Avatar extended with `presencePosition` prop: `top-right` (default) / `bottom-right` / `top-left` / `bottom-left`. Exported `AvatarPresencePosition` type. Additive — no existing Avatar API changes.

#### Drag and Drop

- **Sortable** (`DS-80`) — `@dnd-kit/core` + `@dnd-kit/sortable`; list reorder + cross-list (Kanban) drag; keyboard Space-to-lift / Arrow-to-move / Space-to-drop (WAI-ARIA sortable); 1px `var(--amber)` drop indicator between items; `prefers-reduced-motion` respected (instant reposition, no spring easing); exports: `Sortable`, `SortableItem`, `SortableDndContext`.

#### Illustrations subpath

- **Illustrations** (`DS-81`) — `/illustrations` subpath export (`@akhil-saxena/design-system/illustrations`); 24 named SVG React components (tree-shakeable); uses CSS custom property tokens for theme-aware colour; `width` + `height` props default `120×120`. Components: `MailSent`, `Documents`, `Rocket`, `Celebrate`, `Lightbulb`, `Idea`, `IllustrationSearch`, `Plant`, `Cloud`, `EmptyBox`, `ConnectionLost`, `IllustrationError`, `Inbox`, `GraphUp`, `Chart`, `CalendarEvent`, `Team`, `Thinking`, `Lock`, `Puzzle`, `Workflow`, `Travel`, `IllustrationSuccess`, `PhoneScreen`.

### Infrastructure

- Added `@dnd-kit/core@^6.3.1`, `@dnd-kit/sortable@^10.0.0`, `@dnd-kit/utilities@^3.2.2` as production dependencies.
- Added `@akhil-saxena/design-system/illustrations` subpath export in `package.json` and tsup config.
- tsup now builds 4 entries: `index`, `hooks`, `icons`, `illustrations`.

### Migration from 0.x

No breaking changes. All v0.x exports are preserved at their original import paths. The `/illustrations` subpath is new — no existing import paths changed.

```typescript
// New in v1.0.0 — layout shell
import { AppShell, AppBar, Footer } from '@akhil-saxena/design-system';

// New in v1.0.0 — patterns
import { Wizard, Coachmark } from '@akhil-saxena/design-system';
import { PasswordStrength, FieldError, FormErrorSummary } from '@akhil-saxena/design-system';

// New in v1.0.0 — interaction
import { InlineEdit, SearchAndFilters } from '@akhil-saxena/design-system';
import { Avatar } from '@akhil-saxena/design-system'; // Presence position extended, non-breaking

// New in v1.0.0 — drag and drop
import { Sortable, SortableItem, SortableDndContext } from '@akhil-saxena/design-system';

// New in v1.0.0 — illustrations subpath
import { EmptyBox, MailSent, Rocket, IllustrationSearch } from '@akhil-saxena/design-system/illustrations';
```

---

## 0.6.0 — Wave 6: Data Display Primitives + Canonical Icons

### New primitives (DS-60 through DS-70)

- **Icon** (`DS-60`) — Brand-lock wrapper around lucide-react with built-in size 20, strokeWidth 1.5, `currentColor` defaults. Pre-wrapped icons exported via new subpath `@akhil-saxena/design-system/icons` — tree-shakeable. 14 existing primitives refactored to consume canonical icons; per-callsite drift on stroke-width / size eliminated.
- **Table** (`DS-61`) — Compound primitive: `Table.Root`, `Table.Header`, `Table.HeaderCell`, `Table.Body`, `Table.Row`, `Table.Cell`, `Table.SelectAllCell`, `Table.SelectCell`, `Table.Pagination`. Helper hooks: `useSortableTable`, `useTableSelection`, `useResizableColumns`. Three densities (`cozy`/`comfortable`/`spacious`), sticky-header opt-in, click-anywhere sort headers, single+multi selection with indeterminate, drag-to-resize with min 60px, paginated nav with truncation algorithm.
- **Tabs** (`DS-62`) — WAI-ARIA tab pattern with two visual variants (underline default + pill), optional count badges, automatic and manual activation modes, ResizeObserver-driven overflow menu via DSDropdown for narrow viewports.
- **SegmentedControl** (`DS-63`) — Pill-shaped 2-5 option `radiogroup` with full Arrow/Home/End keyboard model. Three sizes via `data-size`. Used by Calendar's view-mode toggle.
- **Accordion** (`DS-64`) — WAI-ARIA disclosure pattern (NOT the deprecated tablist accordion). `Accordion.Item` compound member, single + multi-expand modes, configurable heading level (h2-h6), reduced-motion support.
- **Carousel** (`DS-65`) — Hand-rolled WAI-ARIA carousel with Pointer Events touch swipe, opt-in autoplay (gated on `prefers-reduced-motion`), pause-on-hover/focus, arrow + dot navigation. No external dep (Embla considered, rejected for v0.6).
- **Timeline** (`DS-66`) — Read-only ordered-list display with `<time>` semantic elements, horizontal + vertical orientations, optional click handlers, dot + connector line via CSS pseudo-elements.
- **InfiniteList** (`DS-67`) — IntersectionObserver-driven loading sentinel with `hasMore` + `loading` guards, default Skeleton loading slot, end-of-list slot. Virtualization left to consumer (TanStack Virtual recipe documented).
- **Calendar** (`DS-68`) — Three views (`month`/`week`/`day`) with view-mode toggle via SegmentedControl. Event chips on day cells (max 3 + "+N more" overflow Popover, BottomSheet on mobile breakpoint). `Calendar.Agenda` consumer-rendered slot. Multi-day events render single-day chips per day in range. Today highlight in amber, full dark-mode parity. Built on extracted `_internals/calendarGrid` utility shared with DatePicker.
- **Breadcrumbs** (`DS-69`) — `<nav>` + `<ol>` semantic with `aria-current="page"` on last item. Truncation collapses middle items into a DSDropdown menu beyond `maxVisible`.
- **RichText** (`DS-70`) — TipTap-powered headless editor (StarterKit + Link + Placeholder, ~50-70 KB gzipped, externalized in build). Toolbar (Bold/Italic/Underline/Strike/Code/Heading H2-H3/List/OL/Quote/HR/Link) using Button + canonical Icon. Link popover via DSPortal. Three-layer controlled-sync guard prevents the well-known TipTap infinite-loop trap. HTML output by default; JSON via `outputFormat` prop. SSR-safe via `immediatelyRender: false`. Custom toolbar slot.

### Internals

- **calendarGrid utility** (`src/_internals/calendarGrid.ts`) — Pure month-grid math lifted from DatePicker (lines 113-141 in v0.5.x). DatePicker + DateRangePicker refactored to consume; visual baselines remained byte-identical (no `--update-snapshots`). Calendar uses the same utility with `weekStart=1` (Monday-first per handoff).

### Hooks (added to `@akhil-saxena/design-system/hooks` subpath)

- `useReducedMotion` — matchMedia wrapper for prefers-reduced-motion (used by Carousel)
- `useSortableTable` — pure-derivation sort state for Table
- `useTableSelection` — single + multi mode selection state with indeterminate
- `useResizableColumns` — Pointer Events column-resize state with consumer-owned persistence

### Build

- tsup multi-entry: `src/index.ts`, `src/hooks/index.ts`, `src/icons/index.ts` — produces `dist/icons/index.js` + `.d.ts`.
- `package.json` `exports` extended with `./icons` subpath.
- `sideEffects: ["*.css"]` declared (preserves CSS imports through tree-shaking).
- `lucide-react` bumped from `^1.8.0` to `^1.14.0`.
- New deps: `@tiptap/react`, `@tiptap/starter-kit`, `@tiptap/extension-link`, `@tiptap/extension-placeholder`, `@tiptap/extension-underline`, `@tiptap/pm` (all at `^3.22.5`, all externalized).

### Refactors (no behavior change)

- 14 primitives migrated from direct `lucide-react` imports to the canonical `Icon` wrapper:
  AlertBanner, Autocomplete, Checkbox, Chip, CopyToClipboard, DatePicker, DateRangePicker, Lightbox, MultiSelect, NumberStepper, Select, SplitButton, StarRating, Toast.
- `Checkbox` extended with `indeterminate?: boolean` prop (Plan 17-00).

### Visual baselines

- Cumulative regen for v0.6.0 — light + dark stories across all 46 shipped primitives. Pre-existing baselines for DatePicker + DateRangePicker remained byte-identical through the calendarGrid extract (verified before regen).

### Out of scope (deferred to v0.7+)

- Mentions / slash-commands / task-list / code-block-with-syntax-highlighting / collab in RichText.
- Plain-text-only paste mode.
- AgendaList chrome expansion in Calendar.
- Multi-day event spanning bars in Calendar.
- Year-view in Calendar.
- Table column reordering.
- Built-in Table virtualization (consumer brings TanStack Virtual).
- Grid (responsive card grid wrapper) — explicitly skipped; CSS Grid suffices.

---

## 0.5.6 — Dark-mode hover specificity fix

- Fix dark-mode hover state specificity on DatePicker cells so hover does not clobber selected, in-range, range-endpoint, and today styles.

## 0.5.5 — SplitButton width + hover state preservation

- Fix SplitButton full-width layout.
- DatePicker cell hover preserves state styling (selected / in-range / range-endpoints / today).

## 0.5.4 — SplitButton chevron width + accent cleanup

- Fix SplitButton chevron button minimum width.
- Clean up amber accent token usage across primitives.

## 0.5.3 — DateRangePicker range-edge polish

- Fix range-edge visual treatment in DateRangePicker calendar cells.

## 0.5.2 — DateRangePicker dual-endpoint selection marker

- Add dual-endpoint selection marker for DateRangePicker's complete ranges.

## 0.5.1 — DateRangePicker + Select + SplitButton + BottomSheet

- DateRangePicker single-calendar mode.
- DateRangePicker dark-mode parity.
- Time picker integration on DatePicker.
- Select search field.
- SplitButton variants.
- BottomSheet swipe-to-dismiss.

## 0.5.0 — Wave 5: Form Inputs

6 compound form-input primitives: DatePicker, DateRangePicker, MultiSelect, Select, SplitButton, CopyToClipboard.
Internal DSDropdown + DSPortal utilities. 14 helper hooks.

## 0.4.0 — Wave 4: Feedback Primitives

6 feedback primitives: AlertBanner, Toast, Skeleton, ProgressBar, Spinner, Lightbox.

## 0.3.0 — Wave 3: Overlay Primitives

Popover, Modal, BottomSheet, Tooltip.

## 0.2.0 — Wave 2: Input Controls

NumberStepper, RollingNumber, RangeSlider, StarRating, Autocomplete.

## 0.1.0 — Wave 1: Foundation Atoms

Button, TextInput, Textarea, Badge, Chip, Avatar (+ AvatarStack), Checkbox, Radio (+ RadioGroup), Toggle.
Hooks subpath: useFocusTrap, useClickOutside, useReducedMotion, useTokens.
Three CSS layers: tokens.css, primitives.css, utilities.css.
