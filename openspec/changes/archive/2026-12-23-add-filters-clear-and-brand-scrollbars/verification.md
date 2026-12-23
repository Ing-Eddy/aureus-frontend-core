# Verification

Checked on Linux on 2026-12-23, on the built Storybook, with scrollbars visible.

## Chromium 158

| Check | Result |
|---|---|
| All 641 stories, measuring every element that overflows | Every visible scrollbar is 8px (page, table, modal, select list, app layout, code block, message scroller, plain elements). The rest are hidden on purpose |
| Light, dark, and a `.dark` section in a light page | Thumb and arrows in the `--primary` of each |
| Right-to-left | Vertical scrollbar at the left edge, same look |
| `--primary` redefined; one area restyled with plain CSS | Both apply |
| Pressing each of the four arrows | Scrolls 40px in its direction |
| Sidebar collapsed to icons | Hidden, and it still scrolls |
| Message scroller while it scrolls by itself (attribute set by hand) | Transparent thumb, same content width |
| Forced colors | The system's scrollbars |
| Table with no header or pagination | The rounded corners do not cut the arrows |

Three problems were found and fixed here: the code block's fade hid its vertical scrollbar, the table's edge shadow darkened its own, and the filters popover had no accessible name.

## Firefox 159

Thin scrollbar, thumb in `--primary` (also inside a nested `.dark`), transparent background, and `no-scrollbar` hidden. Checked with the compiled stylesheet on a page of plain elements. It showed no arrows on this system.

## Not checked

- **Safari on macOS, and iOS:** no device available. Playwright's WebKit does not start on this system (missing libraries).
- **Chrome and Edge on Windows and macOS.**
