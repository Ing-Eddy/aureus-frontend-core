## Why

`DataTable` gives consumers a popover for their advanced filters but no way to clear them, so every app has to lay out its own button inside `filters.content`.

Scrollbars have no common look either: most scroll areas use the browser's default bar, the sidebar and two shadcn parts use the browser's thin one, and none follows the theme.

## What Changes

**Clear button in the filters popover**

- `filters` accepts `onClear`, `clearLabel` and `clearDisabled`. Passing `onClear` shows a button below the consumer's content.
- The table only sends the signal: pressing the button calls `onClear()` and nothing else. The consumer decides what clearing means.
- `clearLabel` is required by TypeScript with `onClear`; there is no default text.

**One scrollbar style for the whole app**

- Importing `@aureus-core/ui/styles.css` gives every visible scrollbar the same look, the page's included: thin (8px), transparent background, and thumb and arrows in `--primary`, in light and dark mode.
- It applies to the consumer's own scroll areas too, not only to the package's components. Scrollbars hidden on purpose stay hidden.
- No new exports or dependencies. No API is removed or changed.

Out of scope:

- Clearing, resetting or reading filter values inside the table, and closing the popover on clear.
- A clear button outside the popover.
- Arrows in shadcn's `ScrollArea`, which draws its own scrollbar without them.
- Coloring the arrows in Firefox independently, which the browser does not allow.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `data-table`: the filters popover gets an optional clear button, with its required text, and the edge shadows stay clear of the scrollbars.
- `brand-theme`: the stylesheet defines the look of every scrollbar.

## Impact

- `packages/ui/src/components/data-table`: the `filters` types, the popover, the development warnings, the edge shadows (they covered the scrollbars) and their tests.
- `packages/ui/src/styles`: a new `scrollbars.css`, imported by `index.css`.
- `packages/ui/src/components/app-layout`: the sidebar stops asking for the browser's thin scrollbar.
- `apps/storybook`: a story for the clear button, one for scrollbars, and docs in English and Spanish. `README.md` and `CONTRIBUTING.md`.
- **Visible change for consumers:** after updating, all their scrollbars change look, and scroll areas gain a few pixels of width. On macOS, bars that hide on their own become always visible in Chrome, Edge and Safari.
- Release: a `minor` changeset for `@aureus-core/ui`.
