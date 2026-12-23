## Context

See `proposal.md` for the motivation and `specs/` for the behavior. What shapes the approach:

- **The table does not know the filters.** `filters.content` is opaque and `activeCount` is a number from the consumer, so the table can only signal. `reload.onReload` and `error.onRetry` already work this way.
- **A text required by an optional callback** already has a pattern: `DataTableErrorOptions` is a union in which `onRetry` requires `retryLabel`.
- **There are two ways to style scrollbars, and they exclude each other.** `::-webkit-scrollbar*` styles every part, arrows included. The standard `scrollbar-width` and `scrollbar-color` cannot style arrows separately, and in Chromium either one, when not `auto`, turns the pseudo-elements off for that element. `scrollbar-color` is also inherited.
- **`src/shadcn/**` is not edited by hand.** `message-scroller` and `code-block` use Tailwind's `scrollbar-thin`, and `scroll-area` has its own thumb with `bg-border`.

A throwaway page in Chromium 158 confirmed:

| Case | Result |
|---|---|
| Pseudo-elements with `var(--primary)` and CSS-gradient arrows | 8px, thumb and arrows in the right color, in light, dark and RTL |
| The same with `scrollbar-width: thin` | Native gray bar, 10px |
| The same with an inherited `scrollbar-color` | Native bar in that color, 15px |
| The same with `scrollbar-width: none` | Hidden |

Compiling a reduced version of the CSS with Tailwind 4.3.5 also kept the pseudo-elements, the `@supports` conditions and the layers. The results in each browser are in `verification.md`.

## Goals / Non-Goals

**Goals:**

- Keep the clear button a signal, independent of every other prop.
- One place that defines scrollbars, with no change per component beyond removing what conflicts.
- Let apps override it with plain CSS.

**Non-Goals:**

- A scrollbar component, or JavaScript that draws scrollbars.
- New CSS variables or props for scrollbar size and color. `--primary` is the setting.

## Decisions

### 1. `onClear`, `clearLabel` and `clearDisabled` on `filters`

`DataTableFiltersOptions` becomes the current fields plus a union: either none of the three, or `onClear` and `clearLabel` with an optional `clearDisabled`.

```tsx
filters={{
  label: t("table.filters"),
  content: <EmployeeFilters value={filters} onChange={setFilters} />,
  activeCount: countActive(filters),
  onClear: () => setFilters(emptyFilters),
  clearLabel: t("table.clearFilters"),
}}
```

- *Alternative: a nested `clear: { label, onClick }`.* It avoids the union, but no other feature nests an action like this, and `search.clearLabel` and `error.retryLabel` are flat.
- *Alternative: a `footer` slot.* More flexible, but every app would lay out the button again.

### 2. Always shown and never closes

The button does not look at `activeCount`: that prop only feeds the badge, and features must stay independent. A consumer who wants the button disabled with no filters writes `clearDisabled: count === 0`. The popover stays open so the user sees the result; to close it, the consumer controls `open`.

- *Alternative: hide it when `activeCount` is 0.* It would make the button invisible to anyone who does not use the badge.
- *Alternative: pass a `close` function to `onClear`.* `open` already covers it.

### 3. `aria-disabled` instead of `disabled`

The usual case is that clearing leaves nothing to clear, so the button becomes disabled right after being pressed. A native `disabled` would drop the keyboard focus from the popover. The button uses `aria-disabled`, ignores presses, and has the same faded look as other disabled buttons.

### 4. Layout

Only with `onClear`, the popover adds a row after the content: a top border and a small `ghost` `Button` of `type="button"`, aligned to the inline end, which mirrors in RTL. Without `onClear` nothing is added.

The popover had no accessible name, which the accessibility check of the new story reports. It now takes the button's `label`, already required, as `aria-label`.

### 5. A global stylesheet, in the base layer

`src/styles/scrollbars.css`, imported by `index.css` after `status.css`, holds everything:

- **Browsers with `::-webkit-scrollbar`** (`@supports selector(::-webkit-scrollbar)`): rules on `:where(*)::-webkit-scrollbar` and its parts.
- **Other browsers** (`@supports not selector(...)`): `scrollbar-width: thin` and `scrollbar-color: var(--primary) transparent` on `:where(*)`. It is on every element, not only `:root`, because an inherited color is already computed and would ignore a nested `.dark`.
- Both are in `@layer base` with `:where()`, so `no-scrollbar`, `scrollbar-none` and an app's own CSS win.
- Both are inside `@media not (forced-colors: active)`, so high contrast keeps the system's scrollbars.

The two blocks must never overlap: a standard property in the first one would turn the styling off.

- *Alternative: only the standard properties.* Shorter, but the arrows and the exact thickness cannot be set in any browser.
- *Alternative: a class or utility per component.* It would not reach the page or the app's own scroll areas, which is what was asked.

### 6. Arrows as CSS gradients

Each arrow is a triangle made of two `linear-gradient`s with `var(--primary)`, on `::-webkit-scrollbar-button:single-button` for each direction. An SVG in a `data:` URL cannot read `var(--primary)`, so it would not follow the theme.

### 7. Removing what conflicts

- `sidebarContentClassName` (app layout) drops `[scrollbar-width:thin]`. The collapsed class that hides the scrollbar stays.
- In the first block, outside any layer so that it wins over Tailwind's utilities, `.scrollbar-thin` goes back to `scrollbar-width: auto`. This covers `message-scroller`, `code-block` and any app that uses the utility, without editing `src/shadcn`.
- `message-scroller` hides its scrollbar with a transparent `scrollbar-color` while it scrolls by itself. In the first block that would bring back a 15px native bar and move the content, so for `[data-slot="message-scroller-viewport"][data-autoscrolling]` the property goes back to `auto` and the thumb and arrows are made transparent.
- shadcn's edge fades (`scroll-fade-*`) are masks on the scrolling element, so they also fade its scrollbars: in a code block that scrolls both ways, the vertical one was almost invisible. In the first block, `message-scroller` and `code-block` add opaque mask layers over the 8px of each scrollbar. For this, `code-block` always reserves the space of its vertical scrollbar, as `message-scroller` already does; otherwise text would show unfaded there. In Firefox the thickness is not known, so its scrollbars still fade with the edge.
- The data table's edge shadows covered its scrollbars, darkening the thumb, mostly in dark mode. `use-scroll-area.ts` now also measures the thickness of the scrollbars and the shadows stop there.
- `scroll-area` is styled through its `data-slot`s: 8px, no padding or border, thumb in `--primary`.

### 8. Files

```
packages/ui/src/
  styles/
    scrollbars.css                  new: all the scrollbar rules
    index.css                       imports it
  scrollbars-css-tests.ts           new: guards the file, next to theme-css-tests.ts
  components/
    data-table/
      types/data-table-feature-types.ts       the union
      components/data-table-filters.tsx       the button
      hooks/use-data-table-warnings.ts        the missing-text warning
      hooks/use-scroll-area.ts                the thickness of the scrollbars, for the shadows
    app-layout/utils/app-layout-classes.ts    drops scrollbar-width
```

The look lives in `styles/` because it belongs to the document, not to a component. The button stays inside `data-table-filters.tsx`: it is a few lines and nothing else uses it.

### 9. How it is tested

jsdom does not draw scrollbars, and headless Chromium hides them by default. So a Node test guards the CSS (no standard property in the first block except the resets, layers, the import), and the look is checked in a real browser with visible scrollbars. The button is covered by component tests and a story.

## Risks / Trade-offs

- [Every consumer app changes look on update, including scroll areas that are not from the package] → It is the goal. `minor` release, stated in the changeset, with the docs showing how to restyle one area.
- [On macOS the bars that hide on their own become always visible and take 8px] → It comes with styling them. Documented.
- [An app or a third-party library that sets `scrollbar-width` or `scrollbar-color` gets the native bar in Chrome] → Documented, with the fix: remove that property.
- [8px is a small target for dragging] → Wheel, touch, keyboard and arrows still work.
- [A theme with a very light `--primary` gives a faint thumb] → The brand color meets the 4.5:1 contrast on the background that `brand-theme` already requires. For other themes it is the app's choice, as with buttons.
- [Firefox or Safari may differ from what is expected] → A verification task for each, recording the result or saying that the browser was not available.
- [A later `shadcn:update` may rename the `data-slot`s or classes used here] → The CSS test checks that they still exist in `src/shadcn/ui`.
