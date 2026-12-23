## 1. Clear button in the filters popover

- [x] 1.1 Add failing tests for every scenario of `specs/data-table/spec.md`: the button and `onClear` in `data-table-header-tests.tsx`, the `@ts-expect-error` for `onClear` without `clearLabel` in `data-table-types-tests.tsx`, and the missing-text warning in `data-table-warnings-tests.tsx`. Verify they fail because the feature is missing
- [x] 1.2 Turn `DataTableFiltersOptions` into the union of design decision 1, with a comment on each prop, and add the `filters.clearLabel` check to `use-data-table-warnings.ts`. Verify the type and warning tests pass with `pnpm --filter @aureus-core/ui typecheck` and `test`
- [x] 1.3 Render the button in `data-table-filters.tsx` (decisions 2 to 4). Verify the header tests of 1.1 pass, including focus kept when `clearDisabled` turns on, and that the existing data-table tests still pass

## 2. Scrollbars

- [x] 2.1 Add `src/scrollbars-css-tests.ts`: `index.css` imports the file; both blocks are in `@layer base` with `:where()` and outside forced colors; the first block sets no standard scrollbar property except the resets to `auto`; and the `data-slot`s and `scrollbar-thin` it relies on exist in `src/shadcn/ui`. Verify it fails
- [x] 2.2 Add `src/styles/scrollbars.css` with the two blocks and the arrows (decisions 5 and 6), and import it in `index.css`. Verify the import, layer and property tests of 2.1 pass
- [x] 2.3 Remove the conflicts (decision 7): the app-layout class, `.scrollbar-thin`, `message-scroller` while it scrolls by itself, and `scroll-area`. Verify all of 2.1 and the app-layout tests pass
- [x] 2.4 Run `pnpm build`. Verify `dist/styles/scrollbars.css` exists and that the built Storybook CSS keeps the `::-webkit-scrollbar-button` rules and both `@supports` blocks

## 3. Storybook and docs

- [x] 3.1 Add an `AdvancedFilters` story to `data-table-stories.tsx`: real filters over the rows, `activeCount`, `onClear`, and `clearDisabled` with no filters. Its `play` applies a filter, clears it, and checks the rows, the badge and the focus. Add `onClear` to the `Playground`'s filters. Verify with `pnpm --filter @aureus-core/storybook test`
- [x] 3.2 Document the three props in `data-table-docs.ts` and, because its template has no code blocks, in a new guide `guides/data-table-filters.mdx`, both in English and Spanish: what the table does and does not do, how to configure it step by step, and examples with local state, with a server query, closing the popover on clear, and disabling the button. Verify the docs tests pass and both languages render
- [x] 3.3 Add a "Scrollbars" section to `guides/theming.mdx` in both languages: what it applies to, what it gives, how it follows `--primary`, how to restyle or hide one scroll area with examples, why not to set `scrollbar-width` or `scrollbar-color`, and the browser differences (Firefox, macOS, iOS, `ScrollArea`). Verify both languages render
- [x] 3.4 Add a `Scrollbars` story next to the foundations with the page, a two-axis area, a table, a code block, a `ScrollArea` and a hidden scrollbar. Verify it passes the Storybook tests in light and dark
- [x] 3.5 Update `README.md` (the `DataTable` summary and the styling section) and `CONTRIBUTING.md` (`scrollbars.css`, the rule that its two blocks never overlap, and what to check after `shadcn:update`). Verify every path and name they mention exists

## 4. Verification and release

- [x] 4.1 In Chromium with visible scrollbars, check every scenario of `specs/brand-theme/spec.md` except Firefox: each component listed, light and dark, RTL, a re-themed `--primary`, hidden scrollbars, forced colors, the message scroller, and the arrows scrolling when pressed. Check that the table's rounded corners do not cut the arrows when there is no header or pagination. Record each result with a screenshot
- [x] 4.2 Check the same page in Firefox and in Safari on macOS. Record each result, and say so if a browser was not available
- [x] 4.3 Add `.changeset/filters-clear-and-brand-scrollbars.md` as a `minor` of `@aureus-core/ui`, saying that every scrollbar of the app changes look and how to restyle one. Verify with `pnpm changeset status`
- [x] 4.4 Run `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build` and `pnpm check:package`. Verify all pass
