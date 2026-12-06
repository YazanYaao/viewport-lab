import type { ChallengeDefinition } from '../types';

function readRhythmMetrics(
  doc: Document,
  win: Window,
): { pad: number; gap: number } | { error: string } {
  const section = doc.querySelector('.fluid-section');
  const cards = doc.querySelector('.fluid-cards');
  if (!section || !cards) {
    return { error: 'Missing .fluid-section or .fluid-cards element.' };
  }
  return {
    pad: parseFloat(win.getComputedStyle(section).paddingLeft || '0'),
    gap: parseFloat(win.getComputedStyle(cards).columnGap || '0'),
  };
}

export const FLUID_UNIT_CHALLENGES: ChallengeDefinition[] = [
  {
    id: 'fluid-hero-type',
    moduleId: 'fluid-units',
    title: 'Fluid Hero Typography',
    difficulty: 'Starter',
    summary:
      'Scale heading size and padding smoothly across viewports using clamp() and viewport units without hard Breakpoints.',
    goal: 'Use clamp(1.25rem, 3.2vw, 2.5rem) on .fluid-hero h1 and clamp(16px, 4vw, 48px) padding on .fluid-hero.',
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
        id: 'fluid-heading-mobile-floor',
        label: 'Keep h1 legible at >= 20px and <= 24px on Mobile (375px)',
        breakpoint: 375,
        evaluate: ({ doc, win }) => {
          const h1 = doc.querySelector('.fluid-hero h1');
          if (!h1) return { passed: false, reason: 'Missing .fluid-hero h1.' };
          const sizePx = parseFloat(win.getComputedStyle(h1).fontSize || '0');
          return sizePx >= 20 && sizePx <= 24
            ? { passed: true }
            : { passed: false, reason: `Expected Mobile h1 between 20px and 24px (got ${sizePx}px).` };
        },
      },
      {
        id: 'fluid-heading-scales-tablet',
        label: 'Scale h1 smoothly between 23px and 36px on Tablet (768px)',
        breakpoint: 768,
        evaluate: ({ doc, win }) => {
          const h1 = doc.querySelector('.fluid-hero h1');
          if (!h1) return { passed: false, reason: 'Missing .fluid-hero h1.' };
          const sizePx = parseFloat(win.getComputedStyle(h1).fontSize || '0');
          return sizePx > 23 && sizePx < 36
            ? { passed: true }
            : {
                passed: false,
                reason: `Expected intermediate fluid h1 size at 768px (got ${sizePx}px).`,
              };
        },
      },
      {
        id: 'fluid-heading-scales-desktop',
        label: 'Scale heading to >= 36px and padding >= 40px on Desktop (1280px)',
        breakpoint: 1280,
        evaluate: ({ doc, win }) => {
          const hero = doc.querySelector('.fluid-hero');
          const h1 = doc.querySelector('.fluid-hero h1');
          if (!hero || !h1) return { passed: false, reason: 'Missing .fluid-hero or h1.' };
          const sizePx = parseFloat(win.getComputedStyle(h1).fontSize || '0');
          const padPx = parseFloat(win.getComputedStyle(hero).paddingLeft || '0');
          if (sizePx < 36) {
            return { passed: false, reason: `Expected h1 font-size >= 36px at 1280px (got ${sizePx}px).` };
          }
          if (padPx < 40) {
            return { passed: false, reason: `Expected fluid padding >= 40px at 1280px (got ${padPx}px).` };
          }
          return { passed: true };
        },
      },
    ],
  },
  {
    id: 'fluid-section-rhythm',
    moduleId: 'fluid-units',
    title: 'Fluid Padding & Gap Scale',
    difficulty: 'Core',
    summary:
      'Use clamp() for both outer section padding and Flex card gap so spatial rhythm scales proportionally across every Stage width.',
    goal: 'Apply clamp(16px, 4vw, 48px) padding on .fluid-section and clamp(12px, 2.5vw, 32px) gap on .fluid-cards.',
    htmlScaffold: `<section class="fluid-section">
  <div class="fluid-cards">
    <article class="fluid-card"><strong>01</strong><p>Fluid outer inset</p></article>
    <article class="fluid-card"><strong>02</strong><p>Fluid gap rhythm</p></article>
    <article class="fluid-card"><strong>03</strong><p>Intrinsic wrapping</p></article>
  </div>
</section>`,
    starterCss: `.fluid-section {
  padding: 16px;
  font-family: system-ui, sans-serif;
}
.fluid-cards {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.fluid-card {
  flex: 1 1 220px;
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 10px;
  padding: 16px;
  color: #e2e8f0;
}`,
    targetCss: `.fluid-section {
  padding: clamp(16px, 4vw, 48px);
  font-family: system-ui, sans-serif;
}
.fluid-cards {
  display: flex;
  flex-wrap: wrap;
  gap: clamp(12px, 2.5vw, 32px);
}
.fluid-card {
  flex: 1 1 220px;
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 10px;
  padding: 16px;
  color: #e2e8f0;
}`,
    checks: [
      {
        id: 'fluid-rhythm-mobile',
        label: 'Use compact padding (16px..20px) and gap >= 12px on Mobile (375px)',
        breakpoint: 375,
        evaluate: ({ doc, win }) => {
          const metrics = readRhythmMetrics(doc, win);
          if ('error' in metrics) return { passed: false, reason: metrics.error };
          if (metrics.pad < 15 || metrics.pad > 20) {
            return { passed: false, reason: `Expected Mobile padding ~16px (got ${metrics.pad}px).` };
          }
          if (metrics.gap < 12) {
            return { passed: false, reason: `Expected Mobile gap >= 12px (got ${metrics.gap}px).` };
          }
          return { passed: true };
        },
      },
      {
        id: 'fluid-rhythm-tablet',
        label: 'Scale padding (25px..38px) and gap (16px..25px) smoothly on Tablet (768px)',
        breakpoint: 768,
        evaluate: ({ doc, win }) => {
          const metrics = readRhythmMetrics(doc, win);
          if ('error' in metrics) return { passed: false, reason: metrics.error };
          if (metrics.pad < 25 || metrics.pad > 38) {
            return {
              passed: false,
              reason: `Expected intermediate fluid padding at 768px (got ${metrics.pad}px).`,
            };
          }
          if (metrics.gap < 16 || metrics.gap > 25) {
            return {
              passed: false,
              reason: `Expected intermediate fluid gap at 768px (got ${metrics.gap}px).`,
            };
          }
          return { passed: true };
        },
      },
      {
        id: 'fluid-rhythm-desktop',
        label: 'Expand padding >= 40px and gap >= 28px on Desktop (1280px)',
        breakpoint: 1280,
        evaluate: ({ doc, win }) => {
          const metrics = readRhythmMetrics(doc, win);
          if ('error' in metrics) return { passed: false, reason: metrics.error };
          if (metrics.pad < 40) {
            return { passed: false, reason: `Expected Desktop padding >= 40px (got ${metrics.pad}px).` };
          }
          if (metrics.gap < 28) {
            return { passed: false, reason: `Expected Desktop gap >= 28px (got ${metrics.gap}px).` };
          }
          return { passed: true };
        },
      },
    ],
  },
  {
    id: 'fluid-viewport-hero',
    moduleId: 'fluid-units',
    title: 'Dynamic Viewport, min() & max() Banner',
    difficulty: 'Pattern',
    summary:
      'Combine dynamic viewport height (dvh), min() container capping, max() padding floor, and clamp() typography.',
    goal: 'Use width: min(100%, 960px), min-height: 75dvh, padding: max(20px, 3vw), and clamp(1.5rem, 4vw, 3rem) on .banner-title.',
    htmlScaffold: `<section class="viewport-banner">
  <h1 class="banner-title">Dynamic Viewport Hero</h1>
  <p>Scales vertically with 75dvh while capping width via min() and padding via max().</p>
</section>`,
    starterCss: `.viewport-banner {
  width: 100%;
  min-height: 180px;
  margin: 0 auto;
  padding: 24px;
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 14px;
  font-family: system-ui, sans-serif;
  color: #e2e8f0;
}
.banner-title {
  margin: 0 0 10px;
  font-size: 22px;
  color: #f8fafc;
}`,
    targetCss: `.viewport-banner {
  width: min(100%, 960px);
  min-height: 75dvh;
  margin: 0 auto;
  padding: max(20px, 3vw);
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 14px;
  font-family: system-ui, sans-serif;
  color: #e2e8f0;
}
.banner-title {
  margin: 0 0 10px;
  font-size: clamp(1.5rem, 4vw, 3rem);
  color: #f8fafc;
}`,
    checks: [
      {
        id: 'viewport-banner-dvh-height',
        label: 'Size .viewport-banner height >= 420px via 75dvh and keep max(20px, 3vw) padding >= 20px on Mobile (375px)',
        breakpoint: 375,
        evaluate: ({ doc, win }) => {
          const banner = doc.querySelector('.viewport-banner');
          if (!banner) return { passed: false, reason: 'Missing .viewport-banner element.' };
          const rect = banner.getBoundingClientRect();
          const pad = parseFloat(win.getComputedStyle(banner).paddingLeft || '0');
          if (rect.height < 420) {
            return {
              passed: false,
              reason: `Expected .viewport-banner height >= 420px from 75dvh (got ${Math.round(rect.height)}px).`,
            };
          }
          if (pad < 20) {
            return { passed: false, reason: `Expected Mobile padding >= 20px (got ${pad}px).` };
          }
          return { passed: true };
        },
      },
      {
        id: 'viewport-banner-tablet-scale',
        label: 'Scale .banner-title (28px..40px) and max() padding (22px..32px) smoothly on Tablet (768px)',
        breakpoint: 768,
        evaluate: ({ doc, win }) => {
          const banner = doc.querySelector('.viewport-banner');
          const title = doc.querySelector('.banner-title');
          if (!banner || !title) {
            return { passed: false, reason: 'Missing .viewport-banner or .banner-title.' };
          }
          const titleSize = parseFloat(win.getComputedStyle(title).fontSize || '0');
          const pad = parseFloat(win.getComputedStyle(banner).paddingLeft || '0');
          if (titleSize <= 28 || titleSize >= 40) {
            return {
              passed: false,
              reason: `Expected intermediate .banner-title size at 768px (got ${titleSize}px).`,
            };
          }
          if (pad <= 22 || pad >= 32) {
            return {
              passed: false,
              reason: `Expected intermediate max(20px, 3vw) padding at 768px (got ${pad}px).`,
            };
          }
          return { passed: true };
        },
      },
      {
        id: 'viewport-banner-desktop-cap-and-title',
        label: 'Cap banner width between 900px..960px via min() and scale title >= 44px on Desktop (1280px)',
        breakpoint: 1280,
        evaluate: ({ doc, win }) => {
          const banner = doc.querySelector('.viewport-banner');
          const title = doc.querySelector('.banner-title');
          if (!banner || !title) {
            return { passed: false, reason: 'Missing .viewport-banner or .banner-title.' };
          }
          const rect = banner.getBoundingClientRect();
          const titleSize = parseFloat(win.getComputedStyle(title).fontSize || '0');
          const pad = parseFloat(win.getComputedStyle(banner).paddingLeft || '0');
          if (rect.width < 900 || rect.width > 960) {
            return {
              passed: false,
              reason: `Expected .viewport-banner width between 900px and 960px (got ${Math.round(rect.width)}px).`,
            };
          }
          if (titleSize < 44) {
            return {
              passed: false,
              reason: `Expected .banner-title font-size >= 44px at 1280px (got ${titleSize}px).`,
            };
          }
          if (pad < 34) {
            return {
              passed: false,
              reason: `Expected .viewport-banner padding >= 34px at 1280px (got ${pad}px).`,
            };
          }
          return { passed: true };
        },
      },
    ],
  },
];
