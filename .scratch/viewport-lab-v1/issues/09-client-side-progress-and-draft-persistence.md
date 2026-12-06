# 09: Client-Side Progress & Draft Persistence (`localStorage`)

**What to build:** Add versioned `localStorage` persistence for solved **Challenge** status, per-**Challenge** and per-**Sandbox** CSS/HTML drafts, active mode/**Module**/**Challenge** selection, and **Stage** dimensions, with corrupt-data recovery and completion indicators in the HUD.

**Blocked by:** 01 (Production App Shell & Vitest Testing Seam), 04 (Off-Screen Check Runner & Target Preview), 06 (Sandbox Mode & Editable Scaffolds)

**Status:** ready-for-agent

- [ ] Passing all **Checks** in a **Challenge** marks it solved and displays a completion badge in the **Challenge** selector.
- [ ] CSS/HTML edits, active mode/selection, solved status, and **Stage** dimensions persist across page reloads via versioned `localStorage`.
- [ ] Corrupt, outdated, or unavailable `localStorage` data falls back safely to defaults without throwing errors.
- [ ] Automated tests verify persistence round-trips, reset clearing, and corrupt-payload recovery.
