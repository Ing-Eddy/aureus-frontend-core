## MODIFIED Requirements

### Requirement: Row actions
With `rowActions`, a last column pinned to the end SHALL show one menu button per row, named by the required `label(row)`. The menu lists `items(row)`, each with a `label`, an optional `icon`, the `destructive` variant, `disabled`, `hidden` and `onSelect(row)`. Hidden items are left out of the menu, and a row whose items are all hidden (or empty) MUST NOT show the menu button.

The menu SHALL be as wide as its longest item needs, never narrower than 128 px, so that a text label stays on one line next to its icon.

#### Scenario: Row action
- **WHEN** the user opens the actions menu of Ada's row and chooses "Edit"
- **THEN** that item's `onSelect` is called with Ada's row data

#### Scenario: Long label
- **WHEN** the user opens a menu with "Change permissions" and an icon
- **THEN** the item is as tall as one with a short label, and its text is not cut off
