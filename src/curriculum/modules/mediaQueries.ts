import { expectFlexDirection, expectMinGap, expectStackedVertically } from '../checkHelpers';
import type { ChallengeDefinition } from '../types';

export const MEDIA_QUERY_CHALLENGES: ChallengeDefinition[] = [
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
      expectFlexDirection(
        '.navbar',
        'column',
        'Stack .navbar vertically on Mobile (375px)',
        375,
        'nav-mobile-column',
      ),
      expectFlexDirection(
        '.navbar',
        'row',
        'Switch .navbar to horizontal row above 640px (768px)',
        768,
        'nav-tablet-row',
      ),
    ],
  },
  {
    id: 'media-article-rail',
    moduleId: 'media-queries',
    title: 'Media Query Reading Rail',
    difficulty: 'Core',
    summary:
      'Stack an article and table-of-contents rail on Mobile, then transition to a side-by-side reading view at 768px.',
    goal: 'Use @media (min-width: 768px) to switch .reading-rail to row layout with at least 24px gap.',
    htmlScaffold: `<main class="reading-rail">
  <article class="rail-article">
    <h1>Mobile-First Breakpoints</h1>
    <p>Design the constrained single-column flow first, then layer horizontal space enhancements.</p>
  </article>
  <aside class="rail-toc">
    <h2>On This Page</h2>
    <p>Overview · Breakpoints · Testing</p>
  </aside>
</main>`,
    starterCss: `.reading-rail {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  font-family: system-ui, sans-serif;
}
.rail-article,
.rail-toc {
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 10px;
  padding: 16px;
  color: #e2e8f0;
}
.rail-article { flex: 1 1 360px; }
.rail-toc { flex: 0 1 220px; }`,
    targetCss: `.reading-rail {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  font-family: system-ui, sans-serif;
}
.rail-article,
.rail-toc {
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 10px;
  padding: 16px;
  color: #e2e8f0;
}
.rail-article { flex: 1 1 360px; }
.rail-toc { flex: 0 1 220px; }

@media (min-width: 768px) {
  .reading-rail {
    flex-direction: row;
    gap: 24px;
  }
}`,
    checks: [
      expectFlexDirection(
        '.reading-rail',
        'column',
        'Stack article and TOC vertically on Mobile (375px)',
        375,
        'rail-mobile-column',
      ),
      expectFlexDirection(
        '.reading-rail',
        'row',
        'Align article and TOC horizontally at Tablet (768px)',
        768,
        'rail-tablet-row',
      ),
      expectMinGap(
        '.reading-rail',
        24,
        'Increase reading rail gap to >= 24px at Desktop (1280px)',
        1280,
        'rail-desktop-gap',
      ),
    ],
  },
  {
    id: 'media-pricing-comparison',
    moduleId: 'media-queries',
    title: 'Breakpoint Pricing Comparison',
    difficulty: 'Pattern',
    summary:
      'Progressively scale a pricing grid from 1 column on Mobile to 2 columns on Tablet and 3 columns on Desktop.',
    goal: 'Use progressive @media (min-width: 640px) and @media (min-width: 1024px) Breakpoints with gap >= 20px.',
    htmlScaffold: `<section class="pricing-grid">
  <article class="plan-card"><strong>Free</strong><p>Core Sandbox</p></article>
  <article class="plan-card featured"><strong>Pro</strong><p>Full Challenges</p></article>
  <article class="plan-card"><strong>Team</strong><p>Shared Workspace</p></article>
</section>`,
    starterCss: `.pricing-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 12px;
  padding: 16px;
  font-family: system-ui, sans-serif;
}
.plan-card {
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 12px;
  padding: 18px;
  color: #e2e8f0;
}`,
    targetCss: `.pricing-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 20px;
  padding: 16px;
  font-family: system-ui, sans-serif;
}
.plan-card {
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 12px;
  padding: 18px;
  color: #e2e8f0;
}

@media (min-width: 640px) {
  .pricing-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (min-width: 1024px) {
  .pricing-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}`,
    checks: [
      expectStackedVertically(
        '.plan-card',
        'Stack plan cards vertically in 1 column on Mobile (375px)',
        375,
        'pricing-mobile-stack',
      ),
      {
        id: 'pricing-tablet-two-col',
        label: 'Show 2 columns on Tablet (768px) with card 3 wrapped to row 2',
        breakpoint: 768,
        evaluate: ({ doc }) => {
          const cards = Array.from(doc.querySelectorAll('.plan-card'));
          if (cards.length < 3) return { passed: false, reason: 'Expected 3 .plan-card items.' };
          const r0 = cards[0].getBoundingClientRect();
          const r1 = cards[1].getBoundingClientRect();
          const r2 = cards[2].getBoundingClientRect();
          if (r1.left <= r0.left || r2.top <= r0.top) {
            return {
              passed: false,
              reason: 'Expected 2 columns on row 1 and 3rd plan wrapped to row 2 at 768px.',
            };
          }
          return { passed: true };
        },
      },
      {
        id: 'pricing-desktop-three-col',
        label: 'Show all 3 plans in 1 row with gap >= 20px on Desktop (1280px)',
        breakpoint: 1280,
        evaluate: ({ doc, win }) => {
          const grid = doc.querySelector('.pricing-grid');
          const cards = Array.from(doc.querySelectorAll('.plan-card'));
          if (!grid || cards.length < 3) {
            return { passed: false, reason: 'Missing pricing grid or plan cards.' };
          }
          const gapPx = parseFloat(win.getComputedStyle(grid).columnGap || '0');
          if (Number.isNaN(gapPx) || gapPx < 20) {
            return { passed: false, reason: `Expected gap >= 20px (got ${gapPx}px).` };
          }
          const rects = cards.map((c) => c.getBoundingClientRect());
          return rects[1].left > rects[0].left && rects[2].left > rects[1].left
            ? { passed: true }
            : { passed: false, reason: 'Expected all 3 plan cards side-by-side at 1280px.' };
        },
      },
    ],
  },
];
