## Why

The row actions menu of `DataTable` takes the width of its trigger, a small icon button, so it always falls back to the 128 px minimum. A label as short as «Cambiar roles» with an icon wraps onto two lines. Found in `aureus-hub` (change `refine-members-list`).

## What Changes

- The row actions menu is as wide as its longest item, with the same 128 px minimum. Labels stay on one line.
- No new public props, exports or dependencies. Consumer code does not change. No breaking changes.

Out of scope: the columns and bulk actions menus, which have their own minimum width, and `shadcn/dropdown-menu`, owned by the shadcn CLI.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `data-table`: «Row actions» says how wide the menu is.

## Impact

- `packages/ui/src/components/data-table/components/data-table-row-actions.tsx`: one class on the menu.
- `apps/storybook`: the `ExpandableRows` story checks a long label in a real browser.
- Release: a `patch` changeset for `@aureus-core/ui`.
