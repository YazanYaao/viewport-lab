import { FLEXBOX_CHALLENGES } from './modules/flexbox';
import { GRID_CHALLENGES } from './modules/grid';
import { MEDIA_QUERY_CHALLENGES } from './modules/mediaQueries';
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
    moduleId: 'flexbox',
    title: 'Flexbox Card Strip',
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
    moduleId: 'grid',
    title: 'CSS Grid Page Shell',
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
    moduleId: 'media-queries',
    title: 'Media Query Navbar',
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
    moduleId: 'container-queries',
    title: 'Container-Aware Card',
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
    moduleId: 'fluid-units',
    title: 'Fluid Clamp Hero',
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
  ...FLEXBOX_CHALLENGES,
  ...GRID_CHALLENGES,
  ...MEDIA_QUERY_CHALLENGES,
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
