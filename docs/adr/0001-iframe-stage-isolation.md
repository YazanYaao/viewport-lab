# Render the Stage inside a sandboxed iframe

We render the **Stage** inside a resizable `<iframe>` rather than a `<div>` in the host document. This ensures native `@media` queries, viewport units (`vw`, `vh`, `dvh`), and `@container` rules evaluate against the simulated **Stage** dimensions instead of the outer browser window, while isolating learner CSS from the app shell.

## Considered Options

- **Host-page `<div>` with CSS rewriting**: Rejected because `@media` and `vw`/`dvh` always bind to the outer window; rewriting them to `@container` or custom properties leaks edge cases and teaches non-standard CSS.
- **CSS `transform: scale()` container**: Does not alter `window.innerWidth` or media-query matching.

## Consequences

- **Checks** and layout overlays must read DOM metrics across the iframe boundary (`contentDocument`), requiring same-origin `srcdoc` rendering.
