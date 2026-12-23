---
"@aureus-core/ui": minor
---

`DataTable`: `filters` accepts `onClear`, `clearLabel` and `clearDisabled` to show a clear button in the filters popover. The table only calls `onClear`; the app decides what to reset.

Every scrollbar of the app now has the same look, including the page's and those of the app's own elements: 8px, a transparent background, and the thumb and arrows in `--primary`. On macOS, scrollbars are always visible in Chrome, Edge and Safari. To restyle one area, use `::-webkit-scrollbar-*` rules in your CSS; to hide it, the `no-scrollbar` class. If an area keeps the browser's scrollbar, remove its `scrollbar-width` or `scrollbar-color`.
