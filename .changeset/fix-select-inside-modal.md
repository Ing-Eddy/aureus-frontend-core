---
"@aureus-core/ui": patch
---

`SelectField` and `SelectControl` now work inside a `Modal`, as a dialog and as a drawer. Their list
is rendered within the panel, so it takes the pointer, the keyboard and scrolling; before, pressing
an option closed the whole modal. While a list is open, Escape and a press outside it close only the
list, and dragging inside it never drags the drawer. No API changes.
