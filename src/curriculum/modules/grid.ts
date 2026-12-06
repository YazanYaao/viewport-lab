import { expectMinGap, expectStackedVertically } from '../checkHelpers';
import type { ChallengeDefinition } from '../types';

export const GRID_CHALLENGES: ChallengeDefinition[] = [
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
      expectStackedVertically(
        '.card',
        'Stack to 1 column at 375px using >= 200px minimum track size',
        375,
        'grid-mobile-single-col',
      ),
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
    id: 'grid-dashboard-areas',
    moduleId: 'grid',
    title: 'Grid Dashboard Layout',
    difficulty: 'Core',
    summary:
      'Stack header, sidebar, content, and footer vertically on Mobile, then transition to a 2-column dashboard grid at 768px.',
    goal: 'Use a single-column grid on Mobile and switch .dashboard-grid to a 2-column track layout with full-span header/footer and gap >= 16px at 768px.',
    htmlScaffold: `<main class="dashboard-grid">
  <header class="dash-cell dash-header">Header</header>
  <aside class="dash-cell dash-sidebar">Sidebar</aside>
  <section class="dash-cell dash-main">Main Workspace</section>
  <footer class="dash-cell dash-footer">Footer</footer>
</main>`,
    starterCss: `.dashboard-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 8px;
  padding: 16px;
  font-family: system-ui, sans-serif;
}
.dash-cell {
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 8px;
  padding: 16px;
  color: #e2e8f0;
  font-weight: 600;
}`,
    targetCss: `.dashboard-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;
  padding: 16px;
  font-family: system-ui, sans-serif;
}
.dash-cell {
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 8px;
  padding: 16px;
  color: #e2e8f0;
  font-weight: 600;
}

@media (min-width: 768px) {
  .dashboard-grid {
    grid-template-columns: 240px 1fr;
  }
  .dash-header,
  .dash-footer {
    grid-column: 1 / -1;
  }
}`,
    checks: [
      expectStackedVertically(
        '.dash-cell',
        'Stack all dashboard regions in 1 column on Mobile (375px)',
        375,
        'dash-mobile-stack',
      ),
      {
        id: 'dash-tablet-two-col',
        label:
          'Place sidebar and main side-by-side while header and footer span full width at Tablet (768px)',
        breakpoint: 768,
        evaluate: ({ doc }) => {
          const header = doc.querySelector('.dash-header');
          const sidebar = doc.querySelector('.dash-sidebar');
          const main = doc.querySelector('.dash-main');
          const footer = doc.querySelector('.dash-footer');
          if (!header || !sidebar || !main || !footer) {
            return { passed: false, reason: 'Missing dashboard regions.' };
          }
          const hRect = header.getBoundingClientRect();
          const sRect = sidebar.getBoundingClientRect();
          const mRect = main.getBoundingClientRect();
          const fRect = footer.getBoundingClientRect();
          if (mRect.left <= sRect.left) {
            return {
              passed: false,
              reason: 'Expected .dash-main beside .dash-sidebar at 768px.',
            };
          }
          if (hRect.width <= sRect.width + 40 || fRect.width <= sRect.width + 40) {
            return {
              passed: false,
              reason: 'Expected .dash-header and .dash-footer to span full width at 768px.',
            };
          }
          return { passed: true };
        },
      },
      expectMinGap(
        '.dashboard-grid',
        16,
        'Set dashboard grid gap to at least 16px on Desktop (1280px)',
        1280,
        'dash-desktop-gap',
      ),
    ],
  },
  {
    id: 'grid-bento-feature',
    moduleId: 'grid',
    title: 'Grid Bento Showcase',
    difficulty: 'Pattern',
    summary:
      'Create an asymmetric bento showcase that stacks on Mobile and spans a 2-column lead tile inside a 3-column Desktop grid.',
    goal: 'Keep 1 column at 375px, expand .bento-grid to 3 columns at 1024px with gap >= 16px, and span .bento-lead across 2 columns.',
    htmlScaffold: `<section class="bento-grid">
  <article class="bento-tile bento-lead">Lead Feature (2 cols)</article>
  <article class="bento-tile">Metric A</article>
  <article class="bento-tile">Metric B</article>
  <article class="bento-tile">Metric C</article>
</section>`,
    starterCss: `.bento-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 10px;
  padding: 16px;
  font-family: system-ui, sans-serif;
}
.bento-tile {
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 12px;
  padding: 20px;
  color: #e2e8f0;
  font-weight: 600;
}`,
    targetCss: `.bento-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;
  padding: 16px;
  font-family: system-ui, sans-serif;
}
.bento-tile {
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 12px;
  padding: 20px;
  color: #e2e8f0;
  font-weight: 600;
}

@media (min-width: 1024px) {
  .bento-grid {
    grid-template-columns: repeat(3, 1fr);
  }
  .bento-lead {
    grid-column: span 2;
  }
}`,
    checks: [
      expectStackedVertically(
        '.bento-tile',
        'Stack all bento tiles vertically on Mobile (375px)',
        375,
        'bento-mobile-stack',
      ),
      {
        id: 'bento-desktop-span',
        label: 'Span .bento-lead wider than secondary tiles in a 3-column grid on Desktop (1280px)',
        breakpoint: 1280,
        evaluate: ({ doc }) => {
          const lead = doc.querySelector('.bento-lead');
          const tiles = Array.from(doc.querySelectorAll('.bento-tile'));
          if (!lead || tiles.length < 2) {
            return { passed: false, reason: 'Missing bento tiles.' };
          }
          const leadRect = lead.getBoundingClientRect();
          const secondRect = tiles[1].getBoundingClientRect();
          if (secondRect.left <= leadRect.left) {
            return { passed: false, reason: 'Expected multi-column bento layout at 1280px.' };
          }
          if (leadRect.width <= secondRect.width * 1.4) {
            return {
              passed: false,
              reason: 'Expected .bento-lead to span 2 columns (wider than secondary tiles).',
            };
          }
          return { passed: true };
        },
      },
      expectMinGap(
        '.bento-grid',
        16,
        'Keep bento grid gap >= 16px on Desktop (1280px)',
        1280,
        'bento-desktop-gap',
      ),
    ],
  },
];
