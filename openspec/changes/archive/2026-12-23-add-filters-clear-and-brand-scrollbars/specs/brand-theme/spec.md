## ADDED Requirements

### Requirement: Scrollbars
Importing `@aureus-core/ui/styles.css` SHALL give every visible scrollbar of the document the same look, vertical and horizontal: the page's, those of the package's components and those of the app's own scroll areas. In browsers that let a page style each part of a scrollbar (Chrome, Edge and Safari on desktop), a scrollbar MUST have:
- a thickness of 8px;
- a transparent background, including the corner where two scrollbars meet;
- a rounded thumb in `--primary`;
- one arrow at each end, in `--primary`, that scrolls in its direction.

The colors MUST follow the `--primary` that applies to the scroll area, so they change with dark mode and with an app's own theme.

In browsers with only the standard scrollbar properties (Firefox), scrollbars MUST be the browser's thin ones, with the thumb in `--primary` and a transparent background; the browser decides whether to show arrows and their color. Where the system draws scrollbars that cannot be styled (such as iOS), they stay native.

shadcn's `ScrollArea` draws its own scrollbar, without arrows: it MUST have the same thickness, background and thumb color.

Scrollbars that a component or an app hides MUST stay hidden. An app MUST be able to restyle a scroll area with its own CSS after the package import, without `!important`. In forced-colors mode (Windows high contrast), scrollbars MUST be the system's.

#### Scenario: Same look everywhere
- **WHEN** an app that imports only `@aureus-core/ui/styles.css` shows, in Chrome, a scrolling page with a `DataTable`, a `Modal` with long content, an open select list, an `AppLayout` sidebar, a code block and a plain `<div>` that scrolls
- **THEN** all their scrollbars are 8px thick, with a transparent background and the thumb and arrows in `--primary`

#### Scenario: Dark mode
- **WHEN** the `dark` class is on `<html>`
- **THEN** the thumb and the arrows use the dark-mode `--primary`

#### Scenario: Re-themed app
- **WHEN** an app redefines `--primary` after the package stylesheet
- **THEN** every scrollbar uses the app's color

#### Scenario: Hidden scrollbars
- **WHEN** the `AppLayout` sidebar is collapsed to icons, or an element has the `no-scrollbar` or `scrollbar-none` class
- **THEN** no scrollbar is shown and the content still scrolls

#### Scenario: Right-to-left
- **WHEN** the document is right-to-left
- **THEN** the vertical scrollbar is at the left edge, with the same look

#### Scenario: Firefox
- **WHEN** the same page is opened in Firefox
- **THEN** its scrollbars are thin, with the thumb in `--primary` and a transparent background

#### Scenario: Message list scrolling by itself
- **WHEN** a message scroller scrolls to a new message by itself
- **THEN** its scrollbar is transparent meanwhile, as before, and the content does not change width
