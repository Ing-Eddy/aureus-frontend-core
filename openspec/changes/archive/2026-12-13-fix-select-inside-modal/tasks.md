## 1. Failing tests first

- [x] 1.1 Add `modal/tests/modal-select-tests.tsx`: single and multiple selection by pointer and keyboard, listbox and `searchable`, dialog and drawer, with `userEvent.setup()` and its pointer-events check on. Verify it fails today with `pointer-events: none`
- [x] 1.2 Add the dismissal cases of `specs/overlays/spec.md` (Escape twice, overlay press twice by mouse and touch, `closeOnEscape={false}`, `closeOnOutsidePress={false}`, `modal={false}`, nested modal, consumer's `preventDefault()`). Verify they fail today

## 2. Portal container

- [x] 2.1 Add `internal/hooks/use-portal-container.ts` (context default `undefined`) and export it from `internal/hooks/index.ts`. Verify with `pnpm --filter @aureus-core/ui typecheck`
- [x] 2.2 Add `modal-portal-container.tsx` (absolute, zero size, `data-vaul-no-drag`) and provide the context in both views. Verify a test finds the element in the panel in both modes, with the attribute
- [x] 2.3 Pass the container to `Select.Portal` and `Combobox.Portal` in `select-roots.tsx`. Verify the selection tests of 1.1 pass and the existing `select-field` tests still pass

## 3. Dismissal guards

- [x] 3.1 Add `modal/hooks/use-modal-popups.ts`: whether a list is open now, and whether one was open when the last press started (`window` capture `pointerdown`, removed on unmount). Verify with a test that the listener is removed when the modal closes
- [x] 3.2 Apply both in `use-modal-dismiss.ts`, after the consumer's handlers and before the `closeOn*` rules. Verify the tests of 1.2 pass and the existing modal tests still pass

## 4. Storybook and docs

- [x] 4.1 Add a `WithSelect` story to `components/overlays/modal/modal-stories.tsx` showing single, multiple with chips, `searchable` and a `SelectControl` in a submitted form. Its `play` opens a list, checks with `document.elementFromPoint` that an option is on top, picks it, and checks the Escape order. Verify with `pnpm build` and `pnpm --filter @aureus-core/storybook test`
- [x] 4.2 In English and Spanish: in `modal-docs.ts`, list the story, add the Escape and outside-press order to the keyboard and accessibility notes and state the two limits (popover inside a modal, clipping by a custom panel class); in the *Fields & controls* guide (the docs template has no code blocks), explain step by step how to put a select in a modal, what it gives and several examples (field, control with a schema, drawer). Verify the Storybook unit tests pass and both locales render the page

## 5. Verification and release

- [x] 5.1 In a real browser, check wheel scrolling, touch scrolling and dragging the list in a drawer, a 420 px high dialog, a narrow viewport and RTL. Record the result of each
- [x] 5.2 In a real browser, check the cases not yet measured: side and top drawers, snap points, `drawerScaleBackground`, `creatable`, select all, and a phone with the on-screen keyboard over a searchable select. Record each result, and say so if a device was not available
- [x] 5.3 Add `.changeset/fix-select-inside-modal.md` as a `patch` of `@aureus-core/ui`. Verify with `pnpm changeset status`
- [x] 5.4 Run `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build` and `pnpm check:package`. Verify all pass
