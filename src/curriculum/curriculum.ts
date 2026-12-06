import type { ChallengeDefinition, ModuleDefinition } from './types';

export const MODULES: ModuleDefinition[] = [
  { id: 'flexbox', name: 'Flexbox' },
  { id: 'grid', name: 'CSS Grid' },
  { id: 'media-queries', name: 'Media Queries' },
  { id: 'container-queries', name: 'Container Queries' },
  { id: 'fluid-units', name: 'Fluid Units' },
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
  },
];
