import { expectFlexDirection, expectMinGap, expectStackedVertically } from '../checkHelpers';
import type { ChallengeDefinition } from '../types';

export const CONTAINER_QUERY_CHALLENGES: ChallengeDefinition[] = [
  {
    id: 'container-profile-card',
    moduleId: 'container-queries',
    title: 'Container-Aware Card',
    difficulty: 'Starter',
    summary:
      'Adapt a profile card layout based on its parent container width rather than the viewport.',
    goal: 'Declare container-type: inline-size on .card-container and switch .profile-card to row with gap >= 16px inside @container (min-width: 420px).',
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
.meta p { margin: 0; font-size: 13px; color: #94a3b8; }`,
    targetCss: `.card-container {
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
  .profile-card {
    flex-direction: row;
    align-items: center;
    gap: 16px;
  }
}`,
    checks: [
      expectFlexDirection(
        '.profile-card',
        'column',
        'Keep .profile-card stacked vertically when container width < 420px (375px Stage)',
        375,
        'container-card-narrow-column',
      ),
      expectFlexDirection(
        '.profile-card',
        'row',
        'Switch .profile-card to horizontal row at container width >= 420px (768px Stage)',
        768,
        'container-wide-row',
      ),
      expectMinGap(
        '.profile-card',
        16,
        'Expand .profile-card gap to >= 16px inside @container (768px Stage)',
        768,
        'container-wide-gap',
      ),
    ],
  },
  {
    id: 'container-dual-slot-grid',
    moduleId: 'container-queries',
    title: 'Dual-Width Container Cards',
    difficulty: 'Core',
    summary:
      'Place the same card component inside a narrow sidebar slot and a wide main slot so each responds independently to its own container.',
    goal: 'Mark .narrow-slot and .wide-slot as inline-size containers and switch .product-tile to row at @container (min-width: 420px).',
    htmlScaffold: `<main class="split-showcase">
  <aside class="narrow-slot">
    <article class="product-tile">
      <div class="thumb">01</div>
      <div><h3>Sidebar Tile</h3><p>Container stays narrow at 340px.</p></div>
    </article>
  </aside>
  <section class="wide-slot">
    <article class="product-tile">
      <div class="thumb">02</div>
      <div><h3>Main Tile</h3><p>Expands into horizontal row on Desktop.</p></div>
    </article>
  </section>
</main>`,
    starterCss: `.split-showcase {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  padding: 16px;
  font-family: system-ui, sans-serif;
}
.narrow-slot {
  flex: 0 0 340px;
  max-width: 340px;
}
.wide-slot {
  flex: 1 1 460px;
}
.product-tile {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 12px;
  color: #e2e8f0;
}
.thumb {
  width: 52px; height: 52px; border-radius: 10px;
  background: #0284c7; color: #fff; font-weight: 700;
  display: grid; place-items: center; flex-shrink: 0;
}`,
    targetCss: `.split-showcase {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  padding: 16px;
  font-family: system-ui, sans-serif;
}
.narrow-slot {
  flex: 0 0 340px;
  max-width: 340px;
  container-type: inline-size;
}
.wide-slot {
  flex: 1 1 460px;
  container-type: inline-size;
}
.product-tile {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 12px;
  color: #e2e8f0;
}
.thumb {
  width: 52px; height: 52px; border-radius: 10px;
  background: #0284c7; color: #fff; font-weight: 700;
  display: grid; place-items: center; flex-shrink: 0;
}

@container (min-width: 420px) {
  .product-tile {
    flex-direction: row;
    align-items: center;
    gap: 16px;
  }
}`,
    checks: [
      {
        id: 'dual-slot-container-types',
        label: 'Declare inline-size or size container-type on both .narrow-slot and .wide-slot',
        breakpoint: 375,
        evaluate: ({ doc, win }) => {
          const narrow = doc.querySelector('.narrow-slot');
          const wide = doc.querySelector('.wide-slot');
          if (!narrow || !wide) return { passed: false, reason: 'Missing container slots.' };
          const nType = win.getComputedStyle(narrow).containerType;
          const wType = win.getComputedStyle(wide).containerType;
          const isValid = (t: string) => t === 'inline-size' || t === 'size';
          return isValid(nType) && isValid(wType)
            ? { passed: true }
            : {
                passed: false,
                reason: `Expected container-type inline-size or size on both slots (got "${nType}" / "${wType}").`,
              };
        },
      },
      {
        id: 'dual-slot-independent-desktop',
        label:
          'Keep .narrow-slot tile stacked while .wide-slot tile switches to row on Desktop (1280px)',
        breakpoint: 1280,
        evaluate: ({ doc, win }) => {
          const narrowTile = doc.querySelector('.narrow-slot .product-tile');
          const wideTile = doc.querySelector('.wide-slot .product-tile');
          if (!narrowTile || !wideTile) {
            return { passed: false, reason: 'Missing .product-tile elements.' };
          }
          const narrowDir = win.getComputedStyle(narrowTile).flexDirection;
          const wideDir = win.getComputedStyle(wideTile).flexDirection;
          if (narrowDir !== 'column') {
            return {
              passed: false,
              reason: `Expected .narrow-slot tile to stay column (got "${narrowDir}").`,
            };
          }
          if (wideDir !== 'row') {
            return {
              passed: false,
              reason: `Expected .wide-slot tile to switch to row at 1280px (got "${wideDir}").`,
            };
          }
          return { passed: true };
        },
      },
    ],
  },
  {
    id: 'container-stat-banner',
    moduleId: 'container-queries',
    title: 'Container Query Stat Banner',
    difficulty: 'Pattern',
    summary:
      'Build a container-driven KPI strip that stacks stats vertically below 520px and expands to a 3-column grid above 520px.',
    goal: 'Use @container banner (min-width: 520px) to transform .stat-grid into repeat(3, 1fr) with gap >= 20px.',
    htmlScaffold: `<section class="banner-container">
  <div class="stat-grid">
    <article class="stat-card"><span>Active Modules</span><strong>5</strong></article>
    <article class="stat-card"><span>Challenges</span><strong>15</strong></article>
    <article class="stat-card"><span>Breakpoints</span><strong>3+</strong></article>
  </div>
</section>`,
    starterCss: `.banner-container {
  container-type: inline-size;
  container-name: banner;
  padding: 16px;
  font-family: system-ui, sans-serif;
}
.stat-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 10px;
}
.stat-card {
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 10px;
  padding: 16px;
  color: #e2e8f0;
}
.stat-card span { display: block; font-size: 12px; color: #94a3b8; }
.stat-card strong { display: block; font-size: 24px; color: #38bdf8; margin-top: 4px; }`,
    targetCss: `.banner-container {
  container-type: inline-size;
  container-name: banner;
  padding: 16px;
  font-family: system-ui, sans-serif;
}
.stat-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 10px;
}
.stat-card {
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 10px;
  padding: 16px;
  color: #e2e8f0;
}
.stat-card span { display: block; font-size: 12px; color: #94a3b8; }
.stat-card strong { display: block; font-size: 24px; color: #38bdf8; margin-top: 4px; }

@container banner (min-width: 520px) {
  .stat-grid {
    grid-template-columns: repeat(3, 1fr);
    gap: 20px;
  }
}`,
    checks: [
      expectStackedVertically(
        '.stat-card',
        'Stack .stat-card items vertically when banner container < 520px (375px Stage)',
        375,
        'stat-banner-narrow-stack',
      ),
      {
        id: 'stat-banner-wide-three-col',
        label: 'Arrange all 3 .stat-card items side-by-side above 520px (768px Stage)',
        breakpoint: 768,
        evaluate: ({ doc }) => {
          const cards = Array.from(doc.querySelectorAll('.stat-card'));
          if (cards.length < 3) return { passed: false, reason: 'Expected 3 .stat-card items.' };
          const rects = cards.map((c) => c.getBoundingClientRect());
          return rects[1].left > rects[0].left && rects[2].left > rects[1].left
            ? { passed: true }
            : { passed: false, reason: 'Expected 3 columns inside .stat-grid at 768px.' };
        },
      },
      expectMinGap(
        '.stat-grid',
        20,
        'Increase .stat-grid gap to >= 20px when expanded (768px Stage)',
        768,
        'stat-banner-wide-gap',
      ),
    ],
  },
];
