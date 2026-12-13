## ADDED Requirements

### Requirement: An open select list is dismissed before the modal
While a select list is open inside `ModalContent`, Escape or a press outside the list SHALL close only the list. The modal MUST stay open, whatever `closeOnEscape`, `closeOnOutsidePress` and `modal` are. Once the list is closed, the modal's dismissal props apply as before. The consumer's `onEscapeKeyDown` and `onInteractOutside` MUST still be called, and their `preventDefault()` keeps its meaning.

#### Scenario: Escape
- **WHEN** a select list is open inside a modal and the user presses Escape twice
- **THEN** the first press closes only the list and the second closes the modal

#### Scenario: Press on the overlay
- **WHEN** a select list is open inside a modal and the user presses the overlay twice, with a mouse or by touch
- **THEN** the first press closes only the list and the second closes the modal

#### Scenario: Dismissal turned off
- **WHEN** a modal has `closeOnEscape={false}` and the user presses Escape with a select list open
- **THEN** the list closes and the modal stays open

#### Scenario: Nested modal
- **WHEN** a select list is open inside a nested modal and the user presses Escape
- **THEN** only the list closes, and both modals stay open
