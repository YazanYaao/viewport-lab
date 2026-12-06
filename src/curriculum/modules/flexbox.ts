import { expectFlexDirection, expectMinGap } from '../checkHelpers';
import type { ChallengeDefinition } from '../types';

export const FLEXBOX_CHALLENGES: ChallengeDefinition[] = [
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
  flex-direction: column;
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
          if (rects.some((r) => r.right > breakpointWidth + 1 || r.width <= 0)) {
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
      expectMinGap(
        '.card-row',
        16,
        'Set .card-row gap to at least 16px on Tablet (768px)',
        768,
        'flexbox-gap-tablet',
      ),
      {
        id: 'flexbox-columns-desktop',
        label: 'Arrange all 3 cards in a multi-column row with basis >= 200px on Desktop (1280px)',
        breakpoint: 1280,
        evaluate: ({ doc, win }) => {
          const cards = Array.from(doc.querySelectorAll('.card'));
          if (cards.length < 3) return { passed: false, reason: 'Expected 3 .card elements.' };
          const rects = cards.map((c) => c.getBoundingClientRect());
          if (!(rects[1].left > rects[0].left && rects[2].left > rects[1].left)) {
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
    goal: 'Use justify-content: space-between with flex-wrap: wrap and at least 16px gap on .split-header.',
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
      expectMinGap(
        '.split-header',
        16,
        'Use at least 16px gap on .split-header at Desktop (1280px)',
        1280,
        'split-header-gap',
      ),
    ],
  },
  {
    id: 'flexbox-sidebar-feed',
    moduleId: 'flexbox',
    title: 'Flexbox Sidebar + Feed',
    difficulty: 'Pattern',
    summary:
      'Build a classic sidebar-plus-feed pattern that stacks vertically on Mobile and expands fluidly on Tablet/Desktop.',
    goal: 'Stack .layout-body vertically on Mobile, switch to row at 768px with gap >= 20px, and give .feed-panel flex-basis >= 320px.',
    htmlScaffold: `<main class="layout-body">
  <aside class="sidebar-panel">
    <h2>Filters</h2>
    <p>Category & status facets</p>
  </aside>
  <section class="feed-panel">
    <h1>Activity Feed</h1>
    <p>Main content grows to occupy remaining horizontal space.</p>
  </section>
</main>`,
    starterCss: `.layout-body {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 16px;
  font-family: system-ui, sans-serif;
}
.sidebar-panel,
.feed-panel {
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 10px;
  padding: 16px;
  color: #e2e8f0;
}
.sidebar-panel { flex: 0 0 auto; }
.feed-panel { flex: 1 1 200px; }`,
    targetCss: `.layout-body {
  display: flex;
  flex-direction: column;
  flex-wrap: wrap;
  gap: 20px;
  padding: 16px;
  font-family: system-ui, sans-serif;
}
.sidebar-panel,
.feed-panel {
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 10px;
  padding: 16px;
  color: #e2e8f0;
}
.sidebar-panel { flex: 0 1 240px; }
.feed-panel { flex: 1 1 320px; }

@media (min-width: 768px) {
  .layout-body {
    flex-direction: row;
  }
}`,
    checks: [
      expectFlexDirection(
        '.layout-body',
        'column',
        'Stack .layout-body vertically on Mobile (375px)',
        375,
        'sidebar-feed-mobile-col',
      ),
      expectFlexDirection(
        '.layout-body',
        'row',
        'Arrange sidebar and feed side-by-side at Tablet (768px)',
        768,
        'sidebar-feed-tablet-row',
      ),
      expectMinGap(
        '.layout-body',
        20,
        'Use at least 20px gap between sidebar and feed on Desktop (1280px)',
        1280,
        'sidebar-feed-desktop-gap',
      ),
      {
        id: 'sidebar-feed-basis',
        label: 'Give .feed-panel flex-basis >= 320px on Desktop (1280px)',
        breakpoint: 1280,
        evaluate: ({ doc, win }) => {
          const feed = doc.querySelector('.feed-panel');
          if (!feed) return { passed: false, reason: 'Missing .feed-panel element.' };
          const basisPx = parseFloat(win.getComputedStyle(feed).flexBasis || '0');
          return !Number.isNaN(basisPx) && basisPx >= 320
            ? { passed: true }
            : {
                passed: false,
                reason: `Expected .feed-panel flex-basis >= 320px (got ${Number.isNaN(basisPx) ? 0 : basisPx}px).`,
              };
        },
      },
    ],
  },
];
