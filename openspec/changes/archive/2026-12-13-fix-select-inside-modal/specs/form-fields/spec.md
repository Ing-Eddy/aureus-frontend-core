## ADDED Requirements

### Requirement: Select inside a modal
A `SelectField` or `SelectControl` inside `ModalContent` SHALL be operable exactly as outside a modal, in dialog and in drawer mode, with and without `searchable`. Its list MUST accept pointer, touch and keyboard input, MUST scroll with the wheel and by touch, and MUST NOT be clipped by the panel with its default classes. Picking an option MUST NOT close the modal. Opening the list MUST NOT change the size or spacing of the panel. A select outside a modal MUST behave as before.

#### Scenario: Pick with the pointer
- **WHEN** a user opens a single or a multiple select inside a modal and presses an option
- **THEN** the option is selected and the modal stays open

#### Scenario: Pick with the keyboard
- **WHEN** a keyboard user opens a select inside a modal, moves with the arrow keys and presses Enter
- **THEN** the highlighted option is selected and the modal stays open

#### Scenario: Search inside a modal
- **WHEN** a user types in the search box of a searchable select inside a modal and picks a match
- **THEN** the list is filtered as it is typed and the match is selected

#### Scenario: Long list in a drawer
- **WHEN** a user scrolls a long list inside a drawer, also dragging downwards from the top of the list
- **THEN** the list scrolls and the drawer does not move or close

#### Scenario: Short viewport
- **WHEN** a select is opened inside a dialog on a viewport 420 px high
- **THEN** the whole list is visible and can be scrolled

#### Scenario: Form value
- **WHEN** a user picks options in a `SelectControl` inside a modal and submits the form
- **THEN** the submitted value holds the picked options
