## 1. Menu width

- [x] 1.1 Give the `ExpandableRows` story an item with a long label and check in its `play` that it is as tall as a short one and not cut off. Verify it fails today
- [x] 1.2 Make the row actions menu fit its content in `data-table-row-actions.tsx`. Verify the story passes, and the `data-table` tests still pass

## 2. Release

- [x] 2.1 Add `.changeset/fit-row-actions-menu.md` as a `patch` of `@aureus-core/ui`. Verify with `pnpm changeset status`
- [x] 2.2 Run `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build` and `pnpm check:package`. Verify all pass
