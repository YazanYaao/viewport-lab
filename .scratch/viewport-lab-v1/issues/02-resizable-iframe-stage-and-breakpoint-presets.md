# 02: Resizable `<iframe>` Stage & Breakpoint Presets

**What to build:** Deliver the full same-origin `srcdoc` `<iframe>` **Stage** with smooth width, height, and corner drag handles, a live `W × H` pixel readout, and one-click Mobile (`375px`), Tablet (`768px`), and Desktop (`1280px`) **Breakpoint** presets so `@media`, `vw`/`dvh`, and `@container` rules respond natively to the **Stage** size.

**Blocked by:** 01 (Production App Shell & Vitest Testing Seam)

**Status:** ready-for-agent

- [ ] Clicking Mobile (`375px`), Tablet (`768px`), or Desktop (`1280px`) updates the **Stage** dimensions and `W × H` readout immediately.
- [ ] Dragging the width, height, or corner resize handles clamps dimensions within valid bounds and updates the `<iframe>` size smoothly without pointer capture glitches.
- [ ] Automated tests verify preset selection, pointer-drag resizing, and `W × H` readout updates through the workspace UI.
