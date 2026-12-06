# viewport-lab v1 Specification

## Problem Statement

Learners studying Responsive Web Design (RWD) face constant friction when practicing modern CSS layout techniques. Traditional browser DevTools force learners to resize the entire browser window alongside their code editor, making it awkward to compare Mobile, Tablet, and Desktop **Breakpoints** or inspect how `@media` queries, `@container` rules, and fluid units like `clamp()` behave in isolation. Meanwhile, static tutorials rarely let learners both manipulate visual layout properties and see real CSS update in place, nor do they automatically verify whether a solution actually holds up across multiple viewport sizes.

## Solution

`viewport-lab` is a client-only interactive web application for learning and experimenting with Responsive Web Design inside a **Stage-First** workspace. Learners switch seamlessly between guided **Challenges** (across 5 core **Modules**: Flexbox, CSS Grid, Media Queries, Container Queries, and Fluid Units) and an open **Sandbox**.

The **Stage** renders inside a resizable, sandboxed `<iframe>` that isolates learner CSS from the host shell and lets `@media`, viewport units (`vw`, `dvh`), and `@container` rules respond naturally to the **Stage**'s simulated dimensions. A floating top control bar provides **Module**/**Challenge** navigation, **Breakpoint** presets (`375px`, `768px`, `1280px`), toggleable **Overlays**, a **Target Preview**, and **Check Solution**. A collapsible bottom workbench drawer pairs visual property controls with a **CodeMirror 6** editor in bidirectional sync, preserving full horizontal space above for wide Desktop layouts.

## User Stories

1. As a learner, I want to switch between **Challenge** mode and **Sandbox** mode from the top navigation pill, so that I can move freely between structured practice and open experimentation.
2. As a learner, I want to browse all 5 core RWD **Modules** (Flexbox, CSS Grid, Media Queries, Container Queries, and Fluid Units) with all 15 **Challenges** unlocked by default, so that I can either follow the recommended sequence or jump directly to a topic I need.
3. As a learner, I want each **Challenge** to present a clear layout goal and a list of required **Checks** with their target **Breakpoints**, so that I understand what responsive behavior is expected before editing CSS.
4. As a learner, I want to toggle a **Target Preview** inside the **Stage** at any **Stage** width, so that I can compare the expected layout directly against my current work across sizes.
5. As a learner, I want to resize the **Stage** smoothly via width, height, and corner drag handles while watching a live `W × H` pixel readout, so that I can observe exact reflow points and fluid scaling.
6. As a learner, I want one-click **Breakpoint** presets for Mobile (`375px`), Tablet (`768px`), and Desktop (`1280px`), so that I can jump immediately to standard device widths without manual dragging.
7. As a learner, I want native `@media` queries, `vw`/`dvh` units, and `@container` queries inside the **Stage** to respond to the **Stage** dimensions rather than my outer browser window, so that Desktop layouts work accurately even inside a smaller laptop viewport.
8. As a learner, I want a **Stage-First** layout with a collapsible bottom workbench drawer, so that wide Desktop (`1280px`) **Stages** are never squeezed by permanent left and right sidebars.
9. As a learner, I want to toggle visual **Overlays** on the **Stage** to highlight Flexbox/Grid tracks, gaps, and `@container` query boundaries, so that I can build an accurate mental model of invisible CSS box and track geometry.
10. As a learner, I want visual sliders and toggles for supported responsive properties (such as `gap`, flex wrapping/direction, track min-width, and `@media` threshold) to update my CSS in place, so that I can explore cause-and-effect without losing my custom CSS comments or extra rules.
11. As a learner, I want manual CSS edits in the **CodeMirror 6** editor to reflect immediately in the visual controls and live **Stage**, so that code and controls never drift out of sync.
12. As a learner, I want incomplete or invalid CSS syntax in the editor to show a non-blocking diagnostic without resetting my text or crashing the **Stage**, so that I can type multi-line rules naturally.
13. As a learner, I want to inspect a **Challenge**'s fixed HTML **Scaffold** in read-only mode, so that I know which selectors and elements to style without accidentally breaking automated **Checks**.
14. As a learner, I want to switch preset **Scaffolds** and edit both HTML and CSS freely in **Sandbox** mode, so that I can prototype custom responsive patterns from a clean starting point.
15. As a learner, I want to click **Check Solution** to evaluate all **Checks** across every required **Breakpoint** without my visible **Stage** jumping or resizing on screen, so that verification feels fast and non-disruptive.
16. As a learner, I want clear per-**Check** pass/fail feedback showing which **Breakpoint** failed and why, so that I can target my fixes rather than guessing.
17. As a learner, I want a Reset action to restore the starter **Scaffold** CSS for the current **Challenge** or **Sandbox**, so that I can recover cleanly from dead ends.
18. As a learner, I want my **Challenge** completion status, **Sandbox** edits, and workspace preferences persisted automatically in `localStorage`, so that my progress survives page reloads without needing an account.

## Implementation Decisions

- **Stage-First Workspace Layout (Validated Prototype Decision)**: Adopt the **Stage-First** layout validated during UI prototyping (and archived on the `prototype/ui-variants` branch). The root viewport dedicates full width to a dot-grid workspace centering the resizable **Stage**, paired with floating top HUD pills (left: **Module** selector, **Challenge**/**Sandbox** mode toggle, and **Challenge** prompt/**Checks** popover; center: **Breakpoint** presets, **Overlay** toggle, **Target Preview** toggle, and **Check Solution** trigger) and a collapsible bottom workbench drawer containing visual controls alongside the code editor.
- **Sandboxed `<iframe>` Stage Isolation**: Render every **Stage** (and **Target Preview**) inside a same-origin `srcdoc` `<iframe>` rather than a host-page `<div>`. This guarantees native evaluation of `@media`, `vw`/`vh`/`dvh`, and `@container` rules against simulated **Stage** dimensions while preventing host **Tailwind CSS** styles from leaking into learner CSS and vice versa.
- **Curriculum Data Model**: Organize v1 around 5 **Modules** (`flexbox`, `grid`, `media-queries`, `container-queries`, `fluid-units`), 15 progressive **Challenges** (3 per **Module**: Starter, Core, Pattern—all unlocked by default with a recommended sequence), and 5 default **Sandbox** **Scaffolds** (1 per **Module**). Use the core curriculum domain types established in the UI prototype (refined for real multi-breakpoint **Check** descriptors and CSS AST sync metadata):

```ts
// Adapted from prototype mockData domain shapes
export type ModuleId =
  | 'flexbox'
  | 'grid'
  | 'media-queries'
  | 'container-queries'
  | 'fluid-units';

export type WorkspaceMode = 'challenge' | 'sandbox';

export interface BreakpointPreset {
  id: 'mobile' | 'tablet' | 'desktop';
  label: string;
  width: number;
  height: number;
}
```

- **Multi-Breakpoint Computed-Layout Checks**: Evaluate **Challenge** **Checks** on explicit **Check Solution** clicks using an off-screen measurement `<iframe>` (same-origin `srcdoc`) resized sequentially through each **Check**'s target **Breakpoints** (`width` × `height`). Assertions inspect rendered DOM geometry (`getComputedStyle` and `getBoundingClientRect` invariants—such as column count, row stacking, container overlap/overflow, and fluid size monotonic scaling) rather than static CSS text matching or pixel-diffing, and never alter the learner's visible **Stage** size.
- **Bidirectional CSS Sync Engine**: Parse learner CSS with a lightweight CSS parser into a declaration-level model that maps supported properties (e.g., `gap`, `flex-direction`, `flex-wrap`, flex-basis/minmax widths, `@media (min-width: ...)`, `@container` thresholds, and `clamp()` bounds) to visual controls while locating exact character ranges for in-place text updates. Comments, formatting, and arbitrary custom CSS rules remain untouched. On syntax errors, preserve the raw editor string, pause visual control updates, and display a non-blocking syntax diagnostic.
- **CodeMirror 6 & Host Styling**: Replace the prototype `<textarea>` with **CodeMirror 6** configured for CSS (and HTML in **Sandbox** mode, plus read-only HTML inspection in **Challenges**) with inline syntax diagnostics and clean keyboard handling. Style the host application shell exclusively with **Tailwind CSS**.
- **Stage Inspection Overlays**: Implement **Overlay** rendering via injected inspection layers/styles inside the `<iframe>` document (highlighting Flex/Grid container boundaries, track gaps, and `@container` inline-size badges with live container pixel width) so **Overlays** stay pixel-aligned with the simulated layout.
- **Client-Side Persistence (`localStorage`)**: Store solved **Challenge** IDs, per-**Challenge** / per-**Sandbox** CSS and HTML drafts, active mode, and last **Stage** dimensions in versioned `localStorage` entries with safe fallback to defaults on corrupt or missing data. No backend or authentication exists in v1.

## Testing Decisions

- **Testing Philosophy**: Tests must verify observable behavior across high-level module boundaries rather than internal CSS strings, private helpers, or DOM implementation details. Mock nothing except browser `localStorage` where needed; run DOM layout evaluation against real browser layout semantics.
- **Primary Testing Seams**:
  1. **Curriculum & Check Runner Seam**: Given a **Challenge**'s HTML **Scaffold** and a candidate CSS string, invoke the multi-**Breakpoint** **Check** evaluator against a real browser `<iframe>` (via browser-backed component/E2E runner such as Playwright or Vitest browser mode) to confirm known-good solutions pass and broken layouts (e.g., overflowing cards or missing desktop columns) fail with the expected **Check** result.
  2. **Bidirectional CSS Sync Seam**: Pass CSS inputs (valid rules, comments, custom properties, and malformed partial CSS) through the CSS parser/updater boundary and verify both parsed visual control values and in-place CSS patch outputs preserve unrelated declarations and fail soft on syntax errors.
  3. **Persistence & Workspace State Seam**: Exercise the workspace state/persistence store across mode switching, **Module**/**Challenge** selection, reset actions, and reload hydration from `localStorage`.
  4. **Stage & Workbench End-to-End Seam**: Verify switching **Breakpoint** presets, dragging the **Stage**, toggling **Overlay** and **Target Preview**, editing CSS, and clicking **Check Solution** produce the expected rendered feedback in the **Stage-First** UI.
- **Prior Art**: The repository currently contains no automated test suite (only TypeScript type-checking and Vite build verification exist), so these seams establish the initial v1 test suite.

## Out of Scope

- Backend services, user accounts, cloud sync, or community sharing URLs.
- Advanced RWD curriculum topics beyond the 5 core **Modules** in v1 (such as CSS Subgrid, CSS Anchor Positioning, print stylesheets, or RTL logical-property **Modules**).
- Automated live **Check** execution on every keystroke (verification runs on explicit **Check Solution** clicks to avoid distracting learners mid-edit).
- Pixel-by-pixel screenshot diffing or static CSS text grading.
- Multi-file CSS projects or external CSS preprocessors (Sass/Less).

## Further Notes

- Canonical vocabulary is governed by `GLOSSARY.md`; all UI copy, TypeScript symbols, and **Check** descriptions should adhere to those terms and avoid listed synonyms.
- Architectural rationale for `<iframe>` isolation, computed-layout **Checks**, and bidirectional CSS sync is documented in `docs/adr/`.
- All three exploratory UI prototypes (`VariantA`, `VariantB`, `VariantC`) and the dev switcher remain preserved on the `prototype/ui-variants` branch as primary design reference.
