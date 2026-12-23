## MODIFIED Requirements

### Requirement: Advanced filters slot
`filters` SHALL render an icon button, named by the required `label`, that opens a popover containing `filters.content` (any consumer content). The popover MUST be named by `label` too. With `activeCount` greater than zero, the button MUST show the count as a badge, and its accessible description MUST include it. The open state is controllable (`open`, `defaultOpen`, `onOpenChange`). Focus MUST move into the popover when it opens and return to the button when it closes.

With `filters.onClear`, the popover SHALL show a clear button after the content, separated from it, with `clearLabel` as its text. Pressing it MUST call `onClear()` once, with no arguments, and MUST NOT do anything else: the table does not change `activeCount`, the search, the page or any other state, and does not close the popover. Without `onClear` there MUST be no clear button.

The clear button MUST NOT depend on `activeCount`. With `clearDisabled`, it MUST be announced as disabled and MUST NOT call `onClear`, and it MUST stay focusable, so that disabling it in response to a press does not lose the keyboard focus.

#### Scenario: Consumer filters
- **WHEN** the user presses the filters button of a table with `filters={{ label: "Filters", content: <StatusFilter /> }}`
- **THEN** a popover opens with the consumer's `StatusFilter` and no clear button, and pressing Escape closes it and returns focus to the button

#### Scenario: Clear pressed
- **WHEN** the user opens the popover of a table with `filters={{ label: "Filters", content: <StatusFilter />, activeCount: 2, onClear, clearLabel: "Clear filters" }}` and presses "Clear filters"
- **THEN** `onClear` is called once with no arguments, the popover stays open, and the badge still shows 2 until the consumer passes another `activeCount`

#### Scenario: Clear and close
- **WHEN** the consumer controls `open` and sets it to `false` in `onClear`
- **THEN** pressing the clear button closes the popover and focus returns to the filters button

#### Scenario: Nothing to clear
- **WHEN** `onClear` is given and `activeCount` is `0` or not given
- **THEN** the clear button is shown and enabled

#### Scenario: Disabled after clearing
- **WHEN** the consumer sets `clearDisabled` to `true` in response to `onClear`
- **THEN** the button keeps the focus, is announced as disabled, and pressing it again does not call `onClear`

#### Scenario: Filters inside a form
- **WHEN** `filters.content` and the clear button are inside a form
- **THEN** pressing the clear button does not submit it

### Requirement: No default texts
`DataTable` SHALL NOT render any text of its own, visible or accessible, in any language. The texts each feature needs MUST be required by TypeScript when the feature is on:
- `search`: `label`, `submitLabel`, `clearLabel`;
- `reload`, `filters` and `columnToggle`: `label`;
- `filters.onClear`: `filters.clearLabel`;
- `sorting`: `sortLabel`;
- `selection`: `selectRowLabel`; `selectAllLabel` in multiple mode; `actionsLabel` with actions;
- `expansion`: `expandLabel`;
- `rowActions`: `label`;
- `resizing`: `resizeLabel`;
- `pagination`: `previousLabel`, `nextLabel`, `pageLabel`; `pageSizeLabel` with `pageSizes`; `firstLabel`/`lastLabel` with `showFirstLast`;
- `loading`: `loadingLabel`;
- `error.onRetry`: `error.retryLabel`.

For untyped JavaScript, a missing required text MUST log one development warning starting with `DataTable:` that names it.

#### Scenario: Search without its texts
- **WHEN** `search={{ label: "Search" }}` is written in TypeScript
- **THEN** TypeScript reports that `submitLabel` and `clearLabel` are missing

#### Scenario: Clear without its text
- **WHEN** `filters` has `onClear` and no `clearLabel`
- **THEN** TypeScript reports that `clearLabel` is missing, and in untyped JavaScript one development warning names `filters.clearLabel`

### Requirement: Responsive layout
The header, toolbar and pagination SHALL adapt to the table's own width (container queries), not the viewport's. Below the medium container size, the search input MUST take the whole toolbar row with the buttons below it, and the pagination navigation MUST span its row.

The scroll container SHALL show a shadow at each inline edge that hides content, placed next to the pinned columns and mirrored in RTL. The shadows MUST NOT cover the scrollbars.

When the pinned columns would take more than half of the container's width, the pinned data columns MUST scroll with the rest while the selection, expand and actions columns stay pinned; if those still take more than half, every column MUST scroll. The pinning state MUST NOT change, and pinning MUST apply again when the table is wide enough.

#### Scenario: Pinned data columns scroll on a narrow table
- **WHEN** a 400px-wide table pins a 200px Name column, with the 40px selection and actions columns
- **THEN** Name scrolls with the other columns, and the selection and actions columns stay pinned

#### Scenario: Layout follows the table width
- **WHEN** a table is rendered in a 360px-wide box on a wide screen
- **THEN** its search input takes the whole toolbar row and the buttons wrap below it

#### Scenario: Shadow next to the scrollbar
- **WHEN** a table scrolls in both axes and its inline end hides content
- **THEN** the shadow ends where the vertical scrollbar starts, and the scrollbar keeps its color
