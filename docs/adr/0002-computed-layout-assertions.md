# Verify Challenges via multi-breakpoint computed-layout checks

We verify **Challenges** using DOM `getComputedStyle` and `getBoundingClientRect` assertions across multiple target **Breakpoints** rather than static CSS text matching or pixel-diff screenshots. Learners can solve layouts using any valid CSS approach (e.g., different grid shorthands or `clamp()` values) as long as the rendered geometry satisfies the responsive requirements.

## Considered Options

- **Static CSS AST / regex matching**: Rejected because it penalizes valid alternative CSS solutions and cannot verify actual responsive behavior.
- **Pixel-by-pixel screenshot comparison**: Rejected because font rendering, scrollbars, and minor spacing variations make it brittle across browsers and OSes.
