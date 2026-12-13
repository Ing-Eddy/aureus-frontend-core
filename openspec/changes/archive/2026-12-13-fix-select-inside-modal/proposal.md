## Why

`SelectField` and `SelectControl` cannot be used inside a `Modal` (`@aureus-core/ui` 1.1.0): the list is drawn outside the modal's panel, so the modal treats it as part of the page behind it. With the default props, pressing an option closes the whole modal and the form in it is lost. It blocks forms in `aureus-hub` whose designs put a select in a dialog.

Reproduced in Chromium, dialog and drawer, with and without `searchable`:

- the option does not receive the press; the press lands on the overlay and closes the modal;
- the keyboard cannot pick an option;
- a long list does not scroll with the wheel;
- Escape closes the modal while the list is open.

## What Changes

- Inside a `Modal`, the select list is rendered within the modal's panel, so pointer, keyboard, wheel and touch work as they do outside a modal.
- While a select list is open inside a modal, the first Escape and the first outside press close only the list. A second one closes the modal, following `closeOnEscape` and `closeOnOutsidePress`.
- In drawer mode, dragging inside the list scrolls it and does not drag the drawer.
- No new public props, exports or dependencies. Consumer code does not change. No breaking changes.

Out of scope:

- `@aureus-core/ui/shadcn/select` and `shadcn/combobox` used directly. Those files are owned by the shadcn CLI and would need separate wrappers.
- A select inside a popover that is itself inside a modal, when the popover covers the list (see `design.md`, Risks).
- Updating `aureus-hub` after the release.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `form-fields`: select fields must work inside a modal.
- `overlays`: an open select list is dismissed before the modal that holds it.

## Impact

- `packages/ui/src/internal/hooks`: a new internal context that says where popups are rendered.
- `packages/ui/src/components/modal`: publishes that context and holds back its own dismissal while a list is open.
- `packages/ui/src/components/select-field`: reads the context. `SelectControl` gets the fix through it.
- `apps/storybook`: a Modal story with selects, and English and Spanish docs.
- Release: a `patch` changeset for `@aureus-core/ui`.

The toaster was also checked and is not affected: toasts can be closed over a dialog and over a drawer.
