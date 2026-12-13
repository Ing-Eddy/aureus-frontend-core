# Browser verification

Chromium (Playwright 1.65, headless), on 2026-12-13, against the final source. Real mouse and
keyboard input; touch through CDP touch events. A throwaway Vite page, not kept in the repository.

For each row of the first table: the list is on top and inside the viewport, lines up with the
field, scrolls with the wheel, picking an option keeps the modal open, and Escape closes only the
list.

| Case | Result |
|---|---|
| Dialog, 1100 x 800 | pass |
| Dialog, 420 px high | pass |
| Drawer, 375 px and 320 px wide | pass |
| RTL, dialog and drawer | pass |
| Side drawers (left, right) and top drawer | pass |
| Drawer with snap points (0.6, 1) | pass |
| Drawer with `drawerScaleBackground` | pass |
| `creatable`, dialog and drawer | pass |
| Select all, with and without search, dialog and drawer | pass |
| Touch: scroll the list, then drag it down, right and left (bottom, left, right, top, snap points) | pass: it scrolls and the modal stays open |
| Overlay press twice, mouse and touch, dialog and drawer, listbox, search and `modal={false}` | pass (12 of 12): list first, then the modal |
| Phone profile (Pixel 7), searchable | pass, with the limit below |
| Tap outside a searchable list, 10 runs each, CPU 1x and 6x: no modal and dialog | pass: the list closes every time |
| Tap and click on bare panel surface, dialog and drawer, listbox and search | pass: only the list closes |

**Not verified on a real device:** no phone was available, so the on-screen keyboard was only
simulated by shrinking the viewport to 450 px while the search box had focus. iOS Safari and other
engines (Firefox, WebKit) were not tried.

The last two rows were added after a jsdom test failed only in the full suite (see `design.md`,
section 8). Without the outside-press guard, the eight overlay-press tests fail.

The `WithSelect` story of Modal fails when the `container` props are removed from the built
package, and passes with them.
