# 04: Off-Screen Check Runner & Target Preview

**What to build:** Implement the explicit **Check Solution** runner using an off-screen measurement `<iframe>` to evaluate multi-**Breakpoint** computed-layout **Checks** (`getComputedStyle` / `getBoundingClientRect`) without jumping the visible **Stage**, display per-**Check** pass/fail results, and enable toggleable **Target Preview** in **Challenges**.

**Blocked by:** 02 (Resizable `<iframe>` Stage & Breakpoint Presets), 03 (CodeMirror 6 Editor & Bidirectional CSS Sync)

**Status:** ready-for-agent

- [ ] Clicking **Check Solution** evaluates all **Checks** across each target **Breakpoint** off-screen without resizing the visible **Stage**.
- [ ] Each **Check** displays clear pass/fail status along with its target **Breakpoint** and failure reason when unmet.
- [ ] Toggling **Target Preview** renders the expected solution inside the **Stage** at the learner's current dimensions.
- [ ] Automated tests verify that known-good CSS passes and broken layouts fail at the expected **Breakpoints**.
