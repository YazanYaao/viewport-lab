# Bidirectional sync between visual controls and raw CSS

Visual controls and the CSS editor stay bidirectionally synchronized by parsing and updating matching CSS declarations in place rather than locking the editor or generating CSS one-way from form state. Learners can freely write custom CSS (including comments and unsupported properties) while still using sliders and toggles for supported responsive properties.

## Considered Options

- **One-way CSS generation from visual controls**: Rejected because manual edits in the code editor would be overwritten whenever a control is touched.
- **Separate code-only and visual-only modes**: Rejected because learners benefit from immediately seeing how tweaking a visual property changes real CSS syntax.

## Consequences

- Unparseable or incomplete CSS in the editor must preserve raw text and surface a non-blocking diagnostic rather than resetting state or breaking control rendering.
