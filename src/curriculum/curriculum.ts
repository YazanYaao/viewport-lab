import type { ChallengeDefinition, ModuleDefinition, SandboxScaffold } from './types';

export const MODULES: ModuleDefinition[] = [
  { id: 'flexbox', name: 'Flexbox' },
  { id: 'grid', name: 'CSS Grid' },
  { id: 'media-queries', name: 'Media Queries' },
  { id: 'container-queries', name: 'Container Queries' },
  { id: 'fluid-units', name: 'Fluid Units' },
];

export const SANDBOX_SCAFFOLDS: SandboxScaffold[] = [
  {
    id: 'flexbox',
    moduleId: 'flexbox',
    title: 'Flexbox Card Strip',
    description: 'Experiment freely with flex-direction, wrapping, alignment, and gaps.',
    htmlScaffold: `<main class="page">
  <header class="hero">
    <span class="tag">Sandbox · Flexbox</span>
    <h1>Adaptive Card Strip</h1>
  </header>
  <section class="card-row">
    <article class="card"><h3>01 · Align</h3><p>Resize the Stage to test wrapping and alignment.</p></article>
    <article class="card"><h3>02 · Grow</h3><p>Cards share extra space evenly on wide viewports.</p></article>
    <article class="card"><h3>03 · Stack</h3><p>Stack cleanly below your Breakpoint.</p></article>
  </section>
</main>`,
    starterCss: `.page {
  padding: 20px;
  font-family: system-ui, sans-serif;
}
.hero { margin-bottom: 16px; }
.tag { font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: #38bdf8; }
.hero h1 { margin: 4px 0 0; font-size: 20px; color: #f8fafc; }

.card-row {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  gap: 16px;
}

.card {
  flex: 1 1 220px;
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 10px;
  padding: 16px;
  color: #e2e8f0;
}
.card h3 { margin: 0 0 6px; font-size: 15px; color: #f8fafc; }
.card p { margin: 0; font-size: 13px; color: #94a3b8; line-height: 1.45; }`,
  },
  {
    id: 'grid',
    moduleId: 'grid',
    title: 'CSS Grid Page Shell',
    description: 'Explore responsive grid tracks, template areas, and auto-fit grids.',
    htmlScaffold: `<main class="grid-shell">
  <header class="box header">Header</header>
  <aside class="box sidebar">Sidebar</aside>
  <section class="box content">Main Content</section>
  <footer class="box footer">Footer</footer>
</main>`,
    starterCss: `.grid-shell {
  display: grid;
  gap: 12px;
  padding: 16px;
  grid-template-columns: 1fr;
  font-family: system-ui, sans-serif;
}

@media (min-width: 640px) {
  .grid-shell {
    grid-template-columns: 220px 1fr;
  }
  .header, .footer { grid-column: 1 / -1; }
}

.box {
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 8px;
  padding: 16px;
  color: #e2e8f0;
  font-size: 14px;
  font-weight: 600;
}`,
  },
  {
    id: 'media-queries',
    moduleId: 'media-queries',
    title: 'Media Query Navbar',
    description: 'Test mobile-first @media Breakpoints on a responsive navigation bar.',
    htmlScaffold: `<nav class="navbar">
  <span class="brand">viewport-lab</span>
  <div class="links">
    <a href="#">Modules</a>
    <a href="#">Challenges</a>
    <a href="#">Sandbox</a>
  </div>
</nav>`,
    starterCss: `.navbar {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  margin: 16px;
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 10px;
  font-family: system-ui, sans-serif;
}
.brand { font-weight: 700; color: #38bdf8; }
.links { display: flex; flex-direction: column; gap: 8px; }
.links a { color: #cbd5e1; text-decoration: none; font-size: 14px; }

@media (min-width: 640px) {
  .navbar { flex-direction: row; align-items: center; justify-content: space-between; }
  .links { flex-direction: row; gap: 18px; }
}`,
  },
  {
    id: 'container-queries',
    moduleId: 'container-queries',
    title: 'Container-Aware Card',
    description: 'Experiment with @container queries independent of viewport dimensions.',
    htmlScaffold: `<div class="card-container">
  <article class="profile-card">
    <div class="avatar">VL</div>
    <div class="meta">
      <h3>Container-Aware Card</h3>
      <p>Switches from vertical stack to horizontal row at container width 420px.</p>
    </div>
  </article>
</div>`,
    starterCss: `.card-container {
  container-type: inline-size;
  container-name: card;
  padding: 16px;
}
.profile-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 12px;
  font-family: system-ui, sans-serif;
  color: #e2e8f0;
}
.avatar {
  width: 48px; height: 48px; border-radius: 10px;
  background: #0284c7; color: #fff; font-weight: 700;
  display: grid; place-items: center; flex-shrink: 0;
}
.meta h3 { margin: 0 0 4px; font-size: 16px; }
.meta p { margin: 0; font-size: 13px; color: #94a3b8; }

@container card (min-width: 420px) {
  .profile-card { flex-direction: row; align-items: center; }
}`,
  },
  {
    id: 'fluid-units',
    moduleId: 'fluid-units',
    title: 'Fluid Clamp Hero',
    description: 'Scale typography and spacing continuously with clamp(), vw, and dvh.',
    htmlScaffold: `<section class="fluid-hero">
  <span class="eyebrow">Fluid Scale</span>
  <h1>Typography that breathes with the Stage.</h1>
  <p>Drag the Stage handle between 375px and 1280px to watch clamp() scale smoothly.</p>
</section>`,
    starterCss: `.fluid-hero {
  margin: 16px;
  padding: clamp(16px, 4vw, 48px);
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 14px;
  font-family: system-ui, sans-serif;
}
.eyebrow { font-size: 12px; color: #38bdf8; text-transform: uppercase; letter-spacing: 0.08em; }
.fluid-hero h1 {
  margin: 8px 0 12px;
  font-size: clamp(1.25rem, 3.2vw, 2.5rem);
  line-height: 1.15;
  color: #f8fafc;
}
.fluid-hero p {
  margin: 0;
  font-size: clamp(0.875rem, 1.4vw, 1.125rem);
  color: #94a3b8;
  max-width: 58ch;
}`,
  },
];

export const CHALLENGES: ChallengeDefinition[] = [
  {
    id: 'flexbox-card-row',
    moduleId: 'flexbox',
    title: 'Flexbox Card Row',
    difficulty: 'Starter',
    summary:
      'Stack cards vertically on Mobile (375px) and flow into a multi-column wrapping row on Tablet and Desktop.',
    goal: 'Use Flexbox wrapping with a minimum card basis of at least 200px and a 16px gap, switching cleanly at the 640px Breakpoint.',
    htmlScaffold: `<main class="shell">
  <header class="shell-head">
    <span class="badge">Module 1 · Flexbox</span>
    <h1>Pricing Tiers</h1>
    <p>Resize the Stage across Mobile, Tablet, and Desktop Breakpoints.</p>
  </header>
  <section class="card-row">
    <article class="card">
      <span class="tier">Starter</span>
      <strong>$0</strong>
      <p>Core Sandbox & 5 Modules unlocked.</p>
    </article>
    <article class="card featured">
      <span class="tier">Lab Pro</span>
      <strong>$12</strong>
      <p>Custom Breakpoints & layout Overlays.</p>
    </article>
    <article class="card">
      <span class="tier">Team</span>
      <strong>$29</strong>
      <p>Shared Scaffolds & curriculum tracks.</p>
    </article>
  </section>
</main>`,
    starterCss: `.shell {
  padding: 20px;
  font-family: system-ui, -apple-system, sans-serif;
}

.shell-head { margin-bottom: 18px; }
.badge {
  display: inline-block;
  font-size: 11px;
  font-weight: 600;
  color: #38bdf8;
  text-transform: uppercase;
  letter-spacing: 0.06em;
}
.shell-head h1 { margin: 4px 0; font-size: 22px; color: #f8fafc; }
.shell-head p { margin: 0; font-size: 13px; color: #94a3b8; }

.card-row {
  display: flex;
  flex-direction: column;
  flex-wrap: nowrap;
  gap: 8px;
}

.card {
  flex: 1 1 160px;
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 12px;
  padding: 18px;
  color: #e2e8f0;
}
.card.featured {
  border-color: #38bdf8;
  background: linear-gradient(180deg, rgba(56, 189, 248, 0.12), #1e293b);
}
.tier { font-size: 12px; color: #94a3b8; display: block; }
.card strong { display: block; font-size: 26px; margin: 6px 0; color: #f8fafc; }
.card p { margin: 0; font-size: 13px; color: #94a3b8; line-height: 1.45; }

@media (min-width: 640px) {
  .card-row {
    flex-direction: row;
  }
}`,
    targetCss: `.shell {
  padding: 20px;
  font-family: system-ui, -apple-system, sans-serif;
}

.shell-head { margin-bottom: 18px; }
.badge {
  display: inline-block;
  font-size: 11px;
  font-weight: 600;
  color: #38bdf8;
  text-transform: uppercase;
  letter-spacing: 0.06em;
}
.shell-head h1 { margin: 4px 0; font-size: 22px; color: #f8fafc; }
.shell-head p { margin: 0; font-size: 13px; color: #94a3b8; }

.card-row {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  gap: 16px;
}

.card {
  flex: 1 1 220px;
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 12px;
  padding: 18px;
  color: #e2e8f0;
}
.card.featured {
  border-color: #38bdf8;
  background: linear-gradient(180deg, rgba(56, 189, 248, 0.12), #1e293b);
}
.tier { font-size: 12px; color: #94a3b8; display: block; }
.card strong { display: block; font-size: 26px; margin: 6px 0; color: #f8fafc; }
.card p { margin: 0; font-size: 13px; color: #94a3b8; line-height: 1.45; }

@media (min-width: 640px) {
  .card-row {
    flex-direction: row;
  }
}`,
    checks: [
      {
        id: 'flexbox-wrap-mobile',
        label: 'Enable wrapping and avoid horizontal overflow on Mobile (375px)',
        breakpoint: 375,
        evaluate: ({ doc, win, breakpointWidth }) => {
          const row = doc.querySelector('.card-row');
          const cards = Array.from(doc.querySelectorAll('.card'));
          if (!row || cards.length < 2) {
            return { passed: false, reason: 'Expected .card-row with multiple .card elements.' };
          }
          const rowStyle = win.getComputedStyle(row);
          if (rowStyle.flexWrap !== 'wrap') {
            return {
              passed: false,
              reason: `Expected .card-row flex-wrap to be "wrap" (got "${rowStyle.flexWrap}").`,
            };
          }
          const rects = cards.map((card) => card.getBoundingClientRect());
          const overflows = rects.some((r) => r.right > breakpointWidth + 1 || r.width <= 0);
          if (overflows) {
            return {
              passed: false,
              reason: `Cards overflowed the ${breakpointWidth}px Mobile Stage.`,
            };
          }
          if (rects[1].top <= rects[0].top) {
            return {
              passed: false,
              reason: 'Expected cards to stack vertically on Mobile (375px).',
            };
          }
          return { passed: true };
        },
      },
      {
        id: 'flexbox-gap-tablet',
        label: 'Set .card-row gap to at least 16px on Tablet (768px)',
        breakpoint: 768,
        evaluate: ({ doc, win }) => {
          const row = doc.querySelector('.card-row');
          if (!row) return { passed: false, reason: 'Missing .card-row container.' };
          const style = win.getComputedStyle(row);
          const gapPx = parseFloat(style.columnGap || style.gap || '0');
          if (Number.isNaN(gapPx) || gapPx < 16) {
            return {
              passed: false,
              reason: `Expected gap >= 16px (got ${Number.isNaN(gapPx) ? '0' : gapPx}px).`,
            };
          }
          return { passed: true };
        },
      },
      {
        id: 'flexbox-columns-desktop',
        label: 'Arrange all 3 cards in a multi-column row with basis >= 200px on Desktop (1280px)',
        breakpoint: 1280,
        evaluate: ({ doc, win }) => {
          const cards = Array.from(doc.querySelectorAll('.card'));
          if (cards.length < 3) return { passed: false, reason: 'Expected 3 .card elements.' };
          const rects = cards.map((c) => c.getBoundingClientRect());
          const inOneRow = rects[1].left > rects[0].left && rects[2].left > rects[1].left;
          if (!inOneRow) {
            return {
              passed: false,
              reason: 'Expected all 3 cards side-by-side in a row at 1280px.',
            };
          }
          const basisPx = parseFloat(win.getComputedStyle(cards[0]).flexBasis || '0');
          const minWidthPx = parseFloat(win.getComputedStyle(cards[0]).minWidth || '0');
          const effectiveMinBasis = Math.max(
            Number.isNaN(basisPx) ? 0 : basisPx,
            Number.isNaN(minWidthPx) ? 0 : minWidthPx,
          );
          if (effectiveMinBasis < 200) {
            return {
              passed: false,
              reason: `Expected card flex-basis >= 200px (got ${effectiveMinBasis}px).`,
            };
          }
          return { passed: true };
        },
      },
    ],
  },
  {
    id: 'flexbox-split-header',
    moduleId: 'flexbox',
    title: 'Flexbox Split Header',
    difficulty: 'Core',
    summary:
      'Keep brand title and action buttons cleanly aligned and wrapping gracefully when space narrows.',
    goal: 'Use justify-content: space-between with flex-wrap: wrap and an accessible gap on the header bar.',
    htmlScaffold: `<header class="split-header">
  <div class="brand-group">
    <span class="brand-name">viewport-lab</span>
    <span class="brand-sub">Responsive Layout Studio</span>
  </div>
  <div class="actions">
    <button type="button" class="btn">Docs</button>
    <button type="button" class="btn primary">Launch</button>
  </div>
</header>`,
    starterCss: `.split-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 16px;
  padding: 16px;
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 12px;
  font-family: system-ui, sans-serif;
}
.brand-name { display: block; font-weight: 700; color: #f8fafc; }
.brand-sub { display: block; font-size: 12px; color: #94a3b8; }
.actions { display: flex; gap: 8px; }
.btn {
  padding: 6px 12px;
  border-radius: 8px;
  border: 1px solid #334155;
  background: #0f172a;
  color: #e2e8f0;
  font-size: 13px;
}
.btn.primary { background: #38bdf8; color: #0f172a; border-color: #38bdf8; font-weight: 600; }`,
    targetCss: `.split-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin: 16px;
  padding: 16px;
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 12px;
  font-family: system-ui, sans-serif;
}
.brand-name { display: block; font-weight: 700; color: #f8fafc; }
.brand-sub { display: block; font-size: 12px; color: #94a3b8; }
.actions { display: flex; gap: 8px; }
.btn {
  padding: 6px 12px;
  border-radius: 8px;
  border: 1px solid #334155;
  background: #0f172a;
  color: #e2e8f0;
  font-size: 13px;
}
.btn.primary { background: #38bdf8; color: #0f172a; border-color: #38bdf8; font-weight: 600; }`,
    checks: [
      {
        id: 'split-header-wrap',
        label: 'Allow .split-header to wrap on narrow viewports (375px)',
        breakpoint: 375,
        evaluate: ({ doc, win }) => {
          const header = doc.querySelector('.split-header');
          if (!header) return { passed: false, reason: 'Missing .split-header element.' };
          const style = win.getComputedStyle(header);
          return style.flexWrap === 'wrap'
            ? { passed: true }
            : { passed: false, reason: `Expected flex-wrap: wrap (got "${style.flexWrap}").` };
        },
      },
      {
        id: 'split-header-space-between',
        label: 'Push actions to the trailing edge on Desktop (1280px)',
        breakpoint: 1280,
        evaluate: ({ doc, win }) => {
          const header = doc.querySelector('.split-header');
          if (!header) return { passed: false, reason: 'Missing .split-header element.' };
          const style = win.getComputedStyle(header);
          return style.justifyContent === 'space-between'
            ? { passed: true }
            : {
                passed: false,
                reason: `Expected justify-content: space-between (got "${style.justifyContent}").`,
              };
        },
      },
    ],
  },
  {
    id: 'grid-auto-fit',
    moduleId: 'grid',
    title: 'Auto-Fit Feature Grid',
    difficulty: 'Starter',
    summary:
      'Build an intrinsic responsive grid using repeat(auto-fit, minmax()) without media queries.',
    goal: 'Use CSS Grid with minmax(220px, 1fr) and at least 16px gap.',
    htmlScaffold: `<main class="shell">
  <h1 class="grid-title">Intrinsic Grid</h1>
  <section class="card-grid">
    <article class="card"><strong>01</strong><p>Auto-fit track</p></article>
    <article class="card"><strong>02</strong><p>Zero breakpoints</p></article>
    <article class="card"><strong>03</strong><p>Fluid columns</p></article>
    <article class="card"><strong>04</strong><p>Uniform gap</p></article>
  </section>
</main>`,
    starterCss: `.shell { padding: 20px; font-family: system-ui, sans-serif; }
.grid-title { margin: 0 0 14px; font-size: 20px; color: #f8fafc; }
.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 12px;
}
.card {
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 10px;
  padding: 16px;
  color: #e2e8f0;
}
.card strong { color: #38bdf8; }
.card p { margin: 6px 0 0; font-size: 13px; color: #94a3b8; }`,
    targetCss: `.shell { padding: 20px; font-family: system-ui, sans-serif; }
.grid-title { margin: 0 0 14px; font-size: 20px; color: #f8fafc; }
.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
}
.card {
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 10px;
  padding: 16px;
  color: #e2e8f0;
}
.card strong { color: #38bdf8; }
.card p { margin: 6px 0 0; font-size: 13px; color: #94a3b8; }`,
    checks: [
      {
        id: 'grid-mobile-single-col',
        label: 'Stack to 1 column at 375px using >= 200px minimum track size',
        breakpoint: 375,
        evaluate: ({ doc }) => {
          const cards = Array.from(doc.querySelectorAll('.card'));
          if (cards.length < 2) return { passed: false, reason: 'Expected .card items.' };
          const r0 = cards[0].getBoundingClientRect();
          const r1 = cards[1].getBoundingClientRect();
          return r1.top > r0.top
            ? { passed: true }
            : { passed: false, reason: 'Cards should wrap into a single column at 375px.' };
        },
      },
      {
        id: 'grid-desktop-gap',
        label: 'Keep gap >= 16px and multiple columns on Desktop (1280px)',
        breakpoint: 1280,
        evaluate: ({ doc, win }) => {
          const grid = doc.querySelector('.card-grid');
          const cards = Array.from(doc.querySelectorAll('.card'));
          if (!grid || cards.length < 2) {
            return { passed: false, reason: 'Missing .card-grid or .card elements.' };
          }
          const gapPx = parseFloat(win.getComputedStyle(grid).columnGap || '0');
          if (Number.isNaN(gapPx) || gapPx < 16) {
            return { passed: false, reason: `Expected grid gap >= 16px (got ${gapPx}px).` };
          }
          const r0 = cards[0].getBoundingClientRect();
          const r1 = cards[1].getBoundingClientRect();
          return r1.left > r0.left
            ? { passed: true }
            : { passed: false, reason: 'Expected multiple columns on Desktop (1280px).' };
        },
      },
    ],
  },
  {
    id: 'media-responsive-nav',
    moduleId: 'media-queries',
    title: 'Responsive Navigation Bar',
    difficulty: 'Starter',
    summary: 'Stack navigation links vertically on Mobile and align them horizontally above 640px.',
    goal: 'Use a mobile-first @media (min-width: 640px) rule to transition from column to row layout.',
    htmlScaffold: `<nav class="navbar">
  <span class="brand">viewport-lab</span>
  <div class="links">
    <a href="#">Modules</a>
    <a href="#">Challenges</a>
    <a href="#">Sandbox</a>
  </div>
</nav>`,
    starterCss: `.navbar {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  margin: 16px;
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 10px;
  font-family: system-ui, sans-serif;
}
.brand { font-weight: 700; color: #38bdf8; }
.links { display: flex; flex-direction: column; gap: 8px; }
.links a { color: #cbd5e1; text-decoration: none; font-size: 14px; }`,
    targetCss: `.navbar {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  margin: 16px;
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 10px;
  font-family: system-ui, sans-serif;
}
.brand { font-weight: 700; color: #38bdf8; }
.links { display: flex; flex-direction: column; gap: 8px; }
.links a { color: #cbd5e1; text-decoration: none; font-size: 14px; }

@media (min-width: 640px) {
  .navbar { flex-direction: row; align-items: center; justify-content: space-between; }
  .links { flex-direction: row; gap: 18px; }
}`,
    checks: [
      {
        id: 'nav-mobile-column',
        label: 'Stack .navbar vertically on Mobile (375px)',
        breakpoint: 375,
        evaluate: ({ doc, win }) => {
          const nav = doc.querySelector('.navbar');
          if (!nav) return { passed: false, reason: 'Missing .navbar element.' };
          const dir = win.getComputedStyle(nav).flexDirection;
          return dir === 'column'
            ? { passed: true }
            : { passed: false, reason: `Expected column layout on Mobile (got "${dir}").` };
        },
      },
      {
        id: 'nav-tablet-row',
        label: 'Switch .navbar to horizontal row above 640px (768px)',
        breakpoint: 768,
        evaluate: ({ doc, win }) => {
          const nav = doc.querySelector('.navbar');
          if (!nav) return { passed: false, reason: 'Missing .navbar element.' };
          const dir = win.getComputedStyle(nav).flexDirection;
          return dir === 'row'
            ? { passed: true }
            : { passed: false, reason: `Expected row layout at 768px (got "${dir}").` };
        },
      },
    ],
  },
  {
    id: 'container-profile-card',
    moduleId: 'container-queries',
    title: 'Container-Aware Card',
    difficulty: 'Starter',
    summary: 'Adapt a profile card layout based on its parent container width rather than the viewport.',
    goal: 'Declare container-type: inline-size and switch flex-direction at @container (min-width: 420px).',
    htmlScaffold: `<div class="card-container">
  <article class="profile-card">
    <div class="avatar">VL</div>
    <div class="meta">
      <h3>Container-Aware Card</h3>
      <p>Switches from vertical stack to horizontal row at container width 420px.</p>
    </div>
  </article>
</div>`,
    starterCss: `.card-container {
  container-type: inline-size;
  padding: 16px;
}
.profile-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 12px;
  font-family: system-ui, sans-serif;
  color: #e2e8f0;
}
.avatar {
  width: 48px; height: 48px; border-radius: 10px;
  background: #0284c7; color: #fff; font-weight: 700;
  display: grid; place-items: center; flex-shrink: 0;
}
.meta h3 { margin: 0 0 4px; font-size: 16px; }
.meta p { margin: 0; font-size: 13px; color: #94a3b8; }`,
    targetCss: `.card-container {
  container-type: inline-size;
  padding: 16px;
}
.profile-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 12px;
  font-family: system-ui, sans-serif;
  color: #e2e8f0;
}
.avatar {
  width: 48px; height: 48px; border-radius: 10px;
  background: #0284c7; color: #fff; font-weight: 700;
  display: grid; place-items: center; flex-shrink: 0;
}
.meta h3 { margin: 0 0 4px; font-size: 16px; }
.meta p { margin: 0; font-size: 13px; color: #94a3b8; }

@container (min-width: 420px) {
  .profile-card { flex-direction: row; align-items: center; }
}`,
    checks: [
      {
        id: 'container-wide-row',
        label: 'Switch .profile-card to horizontal row at container width >= 420px (768px)',
        breakpoint: 768,
        evaluate: ({ doc, win }) => {
          const card = doc.querySelector('.profile-card');
          if (!card) return { passed: false, reason: 'Missing .profile-card element.' };
          const dir = win.getComputedStyle(card).flexDirection;
          return dir === 'row'
            ? { passed: true }
            : { passed: false, reason: `Expected row layout at 768px (got "${dir}").` };
        },
      },
    ],
  },
  {
    id: 'fluid-hero-type',
    moduleId: 'fluid-units',
    title: 'Fluid Hero Typography',
    difficulty: 'Starter',
    summary: 'Scale heading and spacing smoothly across viewports using clamp() and viewport units.',
    goal: 'Use clamp() on the hero heading and padding so sizing scales smoothly without hard Breakpoints.',
    htmlScaffold: `<section class="fluid-hero">
  <span class="eyebrow">Fluid Scale</span>
  <h1>Typography that breathes with the Stage.</h1>
  <p>Scale smoothly across Stage widths using clamp() and vw units.</p>
</section>`,
    starterCss: `.fluid-hero {
  margin: 16px;
  padding: 20px;
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 14px;
  font-family: system-ui, sans-serif;
}
.eyebrow { font-size: 12px; color: #38bdf8; text-transform: uppercase; letter-spacing: 0.08em; }
.fluid-hero h1 { margin: 8px 0 12px; font-size: 20px; line-height: 1.15; color: #f8fafc; }
.fluid-hero p { margin: 0; font-size: 14px; color: #94a3b8; max-width: 58ch; }`,
    targetCss: `.fluid-hero {
  margin: 16px;
  padding: clamp(16px, 4vw, 48px);
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 14px;
  font-family: system-ui, sans-serif;
}
.eyebrow { font-size: 12px; color: #38bdf8; text-transform: uppercase; letter-spacing: 0.08em; }
.fluid-hero h1 {
  margin: 8px 0 12px;
  font-size: clamp(1.25rem, 3.2vw, 2.5rem);
  line-height: 1.15;
  color: #f8fafc;
}
.fluid-hero p {
  margin: 0;
  font-size: clamp(0.875rem, 1.4vw, 1.125rem);
  color: #94a3b8;
  max-width: 58ch;
}`,
    checks: [
      {
        id: 'fluid-heading-scales-desktop',
        label: 'Heading scales to >= 32px on Desktop (1280px)',
        breakpoint: 1280,
        evaluate: ({ doc, win }) => {
          const h1 = doc.querySelector('.fluid-hero h1');
          if (!h1) return { passed: false, reason: 'Missing .fluid-hero h1.' };
          const sizePx = parseFloat(win.getComputedStyle(h1).fontSize || '0');
          return sizePx >= 32
            ? { passed: true }
            : { passed: false, reason: `Expected h1 font-size >= 32px at 1280px (got ${sizePx}px).` };
        },
      },
    ],
  },
];
