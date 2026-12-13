## Context

`Modal` is built on Radix Dialog (and on Vaul, which uses it, in drawer mode). `SelectField` is built on Base UI `Select` and `Combobox`, whose `Portal` renders to `<body>`. Neither library knows the other's layers. While a modal is open:

- `<body>` has `pointer-events: none`, which the list inherits;
- the focus trap pulls focus back from anything outside the panel;
- the scroll lock cancels wheel and touch scrolling outside the panel;
- the Escape listener runs in the capture phase, before the list's own handler.

The modal tests use `userEvent.setup({ pointerEventsCheck: 0 })`, which hides this kind of failure, and no select test opens a select inside a modal.

Measured with a throwaway spike in Chromium (Playwright, real mouse, keyboard and CDP touch events; dialog and drawer; listbox and combobox):

| Variant | Pointer | Keyboard | Wheel | Escape | Press on overlay | Swipe down on list |
|---|---|---|---|---|---|---|
| Today | closes the modal | fails | fails | closes the modal | not measured | not measured |
| `pointer-events: auto` on the list | works | fails | fails | closes the modal | not measured | not measured |
| List portaled into the panel | works | works | works | closes list and modal | closes list and modal | closes the drawer |
| Portal plus the guard of each column | (works) | (works) | (works) | closes the list | closes the list | drawer stays |

Each guard was measured on top of the portal variant. The complete combination has not been run as one suite; the tasks do that.

## Goals / Non-Goals

**Goals:**

- Selects inside `ModalContent` behave as they do outside a modal, in both modes.
- The select does not import the modal, and the modal does not import the select.
- No public API change and no layout change.

**Non-Goals:**

- The raw shadcn `select` and `combobox` wrappers.
- A generic public "portal container" hook or prop for consumers.
- Stacking a select list above a popover that sits inside a modal.

## Decisions

### 1. Render the list inside the panel

`Portal` of Base UI takes a `container`. With the list inside the panel, the pointer rules, focus trap and scroll lock all treat it as part of the modal.

Alternatives rejected:

- `pointer-events: auto` on the list: only the pointer works (table above).
- `modal={false}` on `Modal`: gives up the focus trap, scroll lock and inert page.
- Moving `SelectField` to Radix Select: a rewrite, and Radix has no combobox.

### 2. An internal context carries the container

`PortalContainerContext` has three values, and the difference matters:

| Value | Meaning | Base UI result |
|---|---|---|
| `undefined` (default, no provider) | not inside a modal | renders to `<body>`, as today |
| `null` | inside a panel whose container is not mounted yet | waits |
| element | inside a mounted panel | renders there |

Returning `null` outside a modal would stop every select from ever rendering its list.

A nested modal provides its own container, and React context gives each select the nearest one.

### 3. The container is a zero-size absolute element

A `div` positioned absolutely inside the panel, rendered by both views. A normal child is a flex item of the panel and adds its `gap-4`: measured, the dialog grew 16 px. An absolute element takes no part in the flex layout.

It carries `data-vaul-no-drag`, which Vaul reads from any ancestor. Without it, dragging down at the top of the list closed the drawer.

### 4. The modal holds back its dismissal while a list is open

A list is open when the container holds an element with Base UI's `data-open` attribute. The guard runs in `useModalDismiss`, after the consumer's `onEscapeKeyDown` / `onInteractOutside` (their `preventDefault()` still wins) and before the `closeOn*` rules. It calls `preventDefault()` on the modal's event only, so the list still closes itself.

- **Escape** asks the DOM at that moment: the modal's listener runs first.
- **Outside press** cannot: the list closes before the modal is asked, so the live check returned `false` in every measured case. A capture listener for `pointerdown` on `window` records whether a list was open when the press started. `window` capture runs before any `document` listener, whatever the registration order. Verified with mouse and touch tap.

Alternative rejected: the select reports its open state through the context. It has the same ordering problem and adds plumbing to every popup.

### 5. Folder layout

```
packages/ui/src/
  internal/hooks/
    use-portal-container.ts        new: context and hook (exported from index.ts)
  components/modal/
    components/
      modal-portal-container.tsx   new: the zero-size element
      modal-dialog-view.tsx        renders it and provides the context
      modal-drawer-view.tsx        same
    hooks/
      use-modal-popups.ts          new: container node, "list open now" and "open at press"
      use-modal-panel.ts           wires use-modal-popups
      use-modal-dismiss.ts         applies the guards
    tests/
      modal-select-tests.tsx       new: integration tests
  components/select-field/
    components/select-roots.tsx    passes the container to both portals
```

Why here: the context is shared by two components, so it lives in `internal/`, filed by category (`hooks`). The dismissal logic belongs only to the modal, so it stays in `modal/`. The integration test sits with the modal, like `modal-toast-tests.tsx`.

### 6. Usage

Nothing changes for the consumer. This code, which fails today, works after the fix:

```tsx
<Modal open={open} onOpenChange={setOpen}>
  <ModalContent closeButton closeLabel={t("common.close")}>
    <ModalTitle>{t("members.editRoles")}</ModalTitle>
    <ModalBody>
      <SelectField
        label={t("members.roles")}
        multiple
        multipleDisplay="chips"
        removeChipLabel={(option) => t("common.remove", { name: option.label })}
        options={roles}
      />
    </ModalBody>
  </ModalContent>
</Modal>
```

### 7. Where it is tested

- **jsdom** (`modal-select-tests.tsx`): selection, keyboard, dismissal order, the attribute that stops dragging. It uses `userEvent.setup()` with the pointer-events check on. A tap is dispatched with `fireEvent`: see below.
- **Real browser** (Storybook story with `play`): hit testing and clipping, which jsdom does not compute. Storybook renders the built package, so build first.
- **By hand**: wheel scrolling and touch dragging, which synthetic events in `play` do not reproduce.

### 8. A tap in jsdom

`user-event` sends a tap's compatibility events (`mousedown`, `mouseup`, `click`) in one go and moves the focus on `mousedown`. Base UI's focus manager then marks the press as inside the popup until a 0 ms timer runs. When the machine is loaded the timer has not run at `click`, and a searchable list stays open. It happens with no modal and without this change, so it is not a modal bug; in Chromium the list closed in 10 of 10 taps with the CPU throttled 6 times. The tests dispatch the tap's events without moving the focus.

## Risks / Trade-offs

- **[A select inside a popover inside a modal]** The panel is its own stacking context below the popover. If the popover covers the area of the list, the list is hidden behind it. Measured: a short popover works, a tall one covers the list. It already fails today, so this is not a regression. → Stated as a known limitation in the Modal docs; a later change can give popovers their own container.
- **[A consumer's panel class clips]** `overflow-hidden` or similar in `ModalContent`'s `className` can clip the list. → Documented. The default panel does not clip, also at 420 px high.
- **[Event order depends on library internals]** An upgrade of Base UI or Radix could change which closes first. → The dismissal tests cover both paths.
- **[Not verified]** A real phone with its on-screen keyboard, and engines other than Chromium. Everything else is recorded in `verification.md`.
