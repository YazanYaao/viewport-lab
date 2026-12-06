# 06: Sandbox Mode & Editable Scaffolds

**What to build:** Deliver the full **Sandbox** mode switch allowing learners to edit both HTML and CSS in **CodeMirror 6**, pick from per-**Module** preset **Scaffolds**, and reset code back to the **Scaffold** default cleanly.

**Blocked by:** 02 (Resizable `<iframe>` Stage & Breakpoint Presets), 03 (CodeMirror 6 Editor & Bidirectional CSS Sync)

**Status:** ready-for-agent

- [ ] Switching to **Sandbox** mode unlocks editable HTML alongside CSS in **CodeMirror 6** and hides **Challenge**-only **Checks** and **Target Preview**.
- [ ] Selecting a **Module** in **Sandbox** loads its default **Scaffold** HTML and CSS, and **Reset** restores the original starter state.
- [ ] Automated tests verify switching between **Challenge** and **Sandbox** modes, editing HTML/CSS live, and resetting **Scaffolds**.
