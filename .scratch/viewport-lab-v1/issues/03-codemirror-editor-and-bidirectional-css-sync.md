# 03: CodeMirror 6 Editor & Bidirectional CSS Sync

**What to build:** Replace the prototype textarea with **CodeMirror 6** (CSS syntax highlighting and non-blocking inline syntax diagnostics) and build a declaration-level bidirectional CSS sync engine connecting visual controls (sliders and toggles) to raw CSS in place while preserving comments and custom rules.

**Blocked by:** 01 (Production App Shell & Vitest Testing Seam)

**Status:** ready-for-agent

- [ ] Changing a visual control updates only the corresponding CSS declaration in **CodeMirror 6** while keeping unrelated rules, comments, and formatting intact.
- [ ] Editing valid CSS declarations in **CodeMirror 6** updates the visual controls and live **Stage** immediately.
- [ ] Incomplete or malformed CSS preserves raw editor text, pauses visual control overwrite, and displays a non-blocking syntax diagnostic.
- [ ] Automated tests cover bidirectional sync round-trips, comment preservation, and malformed CSS recovery.
