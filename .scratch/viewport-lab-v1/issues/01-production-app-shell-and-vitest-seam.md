# 01: Production App Shell & Vitest Testing Seam

**What to build:** Promote the validated **Stage-First** workspace shell out of the throwaway prototype into clean production modules, establish the Vitest + React Testing Library test harness, and render the first live **Challenge** (`Flexbox Card Row`) with **Module**/**Challenge** navigation and live CSS injection into the **Stage** `<iframe>`.

**Blocked by:** None (can start immediately)

**Status:** done

- [x] Vitest and React Testing Library (`jsdom`) run via `npm test` with passing smoke tests.
- [x] The root app renders the **Stage-First** shell directly without throwaway prototype switcher scaffolding.
- [x] Learners can switch **Modules** and **Challenges** (defaulting to `Flexbox Card Row`) and see the **Scaffold** HTML and starter CSS rendered inside the **Stage** `<iframe>`.
- [x] Editing CSS updates the **Stage** `<iframe>` document live, and `npm run build` succeeds with zero TypeScript errors.
