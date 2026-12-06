# 05: Stage Layout & Container Overlays

**What to build:** Add toggleable visual **Overlays** rendered inside the **Stage** to highlight Flexbox/Grid container tracks and gaps as well as `@container` inline-size boundaries with live container pixel width badges.

**Blocked by:** 02 (Resizable `<iframe>` Stage & Breakpoint Presets)

**Status:** ready-for-agent

- [ ] Toggling **Overlay** highlights Flex/Grid containers, tracks/gaps, and `@container` boundaries inside the **Stage** `<iframe>`.
- [ ] `@container` boundary badges stay aligned and reflect current container pixel width as the **Stage** resizes.
- [ ] Turning **Overlay** off restores clean **Stage** rendering without altering layout metrics.
- [ ] Automated tests verify **Overlay** toggle behavior and injected guide output in the **Stage** document.
