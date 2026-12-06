// PROTOTYPE ONLY — Throwaway mock curriculum & in-memory state helpers for UI exploration.

export type ModuleId =
  | 'flexbox'
  | 'grid'
  | 'media-queries'
  | 'container-queries'
  | 'fluid-units';

export type WorkspaceMode = 'challenge' | 'sandbox';

export interface CheckItem {
  id: string;
  label: string;
  breakpoint: number;
  evaluate: (css: string, controls: VisualControlsState) => boolean;
}

export interface ChallengeItem {
  id: string;
  moduleId: ModuleId;
  title: string;
  difficulty: 'Starter' | 'Core' | 'Pattern';
  summary: string;
  goal: string;
  htmlScaffold: string;
  starterCss: string;
  targetCss: string;
  checks: CheckItem[];
}

export interface ModuleItem {
  id: ModuleId;
  name: string;
  shortDesc: string;
  sandboxHtml: string;
  sandboxCss: string;
}

export interface BreakpointPreset {
  id: 'mobile' | 'tablet' | 'desktop';
  label: string;
  width: number;
  height: number;
}

export interface VisualControlsState {
  gap: number;
  breakpoint: number;
  cardMinWidth: number;
  flexDirection: 'row' | 'column';
  wrap: boolean;
}

export const BREAKPOINT_PRESETS: BreakpointPreset[] = [
  { id: 'mobile', label: 'Mobile', width: 375, height: 560 },
  { id: 'tablet', label: 'Tablet', width: 768, height: 540 },
  { id: 'desktop', label: 'Desktop', width: 1280, height: 560 },
];

export const MODULES: ModuleItem[] = [
  {
    id: 'flexbox',
    name: 'Flexbox',
    shortDesc: 'Wrapping tracks, direction shifts, and flex-basis sizing.',
    sandboxHtml: `<main class="page">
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
    sandboxCss: `.page {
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
    name: 'CSS Grid',
    shortDesc: 'Intrinsic auto-fit tracks and responsive template areas.',
    sandboxHtml: `<main class="grid-shell">
  <header class="box header">Header</header>
  <aside class="box sidebar">Sidebar</aside>
  <section class="box content">Main Content</section>
  <footer class="box footer">Footer</footer>
</main>`,
    sandboxCss: `.grid-shell {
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
    name: 'Media Queries',
    shortDesc: 'Mobile-first min-width Breakpoints and navigation shifts.',
    sandboxHtml: `<nav class="navbar">
  <span class="brand">viewport-lab</span>
  <div class="links">
    <a href="#">Modules</a>
    <a href="#">Challenges</a>
    <a href="#">Sandbox</a>
  </div>
</nav>`,
    sandboxCss: `.navbar {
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
    name: 'Container Queries',
    shortDesc: 'Component-level @container rules independent of viewport.',
    sandboxHtml: `<div class="card-container">
  <article class="profile-card">
    <div class="avatar">VL</div>
    <div class="meta">
      <h3>Container-Aware Card</h3>
      <p>Switches from vertical stack to horizontal row at container width 420px.</p>
    </div>
  </article>
</div>`,
    sandboxCss: `.card-container {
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
    name: 'Fluid Units',
    shortDesc: 'Smooth typography & spacing with clamp(), vw, and dvh.',
    sandboxHtml: `<section class="fluid-hero">
  <span class="eyebrow">Fluid Scale</span>
  <h1>Typography that breathes with the Stage.</h1>
  <p>Drag the Stage handle between 375px and 1280px to watch clamp() scale smoothly without hard Breakpoints.</p>
</section>`,
    sandboxCss: `.fluid-hero {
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

export const CHALLENGES: ChallengeItem[] = [
  {
    id: 'flexbox-card-row',
    moduleId: 'flexbox',
    title: 'Flexbox Card Row',
    difficulty: 'Starter',
    summary: 'Stack cards vertically on Mobile (375px) and flow into a multi-column wrapping row on Tablet/Desktop.',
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
        id: 'chk-wrap',
        label: 'Enable flex-wrap: wrap on .card-row so cards reflow instead of overflowing',
        breakpoint: 375,
        evaluate: (css, controls) => controls.wrap || /flex-wrap:\s*wrap/.test(css),
      },
      {
        id: 'chk-gap',
        label: 'Set .card-row gap to at least 16px for breathing room',
        breakpoint: 768,
        evaluate: (_css, controls) => controls.gap >= 16,
      },
      {
        id: 'chk-basis',
        label: 'Set card min basis >= 200px so 375px stacks cleanly and 1280px shows 3 columns',
        breakpoint: 1280,
        evaluate: (_css, controls) => controls.cardMinWidth >= 200,
      },
    ],
  },
  {
    id: 'grid-auto-fit',
    moduleId: 'grid',
    title: 'Auto-Fit Feature Grid',
    difficulty: 'Core',
    summary: 'Build an intrinsic responsive grid using repeat(auto-fit, minmax()) without media queries.',
    goal: 'Use CSS Grid with minmax(220px, 1fr) and at least 16px gap.',
    htmlScaffold: `<main class="shell">
  <h1 style="margin:0 0 14px;font-size:20px;color:#f8fafc;font-family:system-ui">Intrinsic Grid</h1>
  <section class="card-row">
    <article class="card"><strong>01</strong><p>Auto-fit track</p></article>
    <article class="card"><strong>02</strong><p>Zero breakpoints</p></article>
    <article class="card"><strong>03</strong><p>Fluid columns</p></article>
    <article class="card"><strong>04</strong><p>Uniform gap</p></article>
  </section>
</main>`,
    starterCss: `.shell { padding: 20px; font-family: system-ui, sans-serif; }
.card-row {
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
.card-row {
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
        id: 'chk-grid-min',
        label: 'Use minmax(200px+, 1fr) for intrinsic tracks',
        breakpoint: 768,
        evaluate: (_css, controls) => controls.cardMinWidth >= 200,
      },
      {
        id: 'chk-grid-gap',
        label: 'Set grid gap to at least 16px',
        breakpoint: 1280,
        evaluate: (_css, controls) => controls.gap >= 16,
      },
    ],
  },
];

export function parseControlsFromCss(css: string): VisualControlsState {
  const gapMatch = css.match(/gap:\s*(\d+)px/);
  const mediaMatch = css.match(/@media\s*\(\s*min-width:\s*(\d+)px\s*\)/);
  const basisMatch = css.match(/flex:\s*1\s+1\s+(\d+)px/) ?? css.match(/minmax\(\s*(\d+)px/);
  const dirMatch = css.match(/\.card-row\s*\{[^}]*flex-direction:\s*(row|column)/);
  const wrapMatch = css.match(/flex-wrap:\s*(wrap|nowrap)/);

  return {
    gap: gapMatch ? Number(gapMatch[1]) : 16,
    breakpoint: mediaMatch ? Number(mediaMatch[1]) : 640,
    cardMinWidth: basisMatch ? Number(basisMatch[1]) : 220,
    flexDirection: dirMatch?.[1] === 'column' ? 'column' : 'row',
    wrap: wrapMatch ? wrapMatch[1] === 'wrap' : true,
  };
}

export function applyControlsToCss(css: string, next: Partial<VisualControlsState>): string {
  let updated = css;
  if (next.gap !== undefined) {
    updated = updated.replace(/gap:\s*\d+px/, `gap: ${next.gap}px`);
  }
  if (next.breakpoint !== undefined) {
    updated = updated.replace(
      /(@media\s*\(\s*min-width:\s*)\d+px(\s*\))/,
      `$1${next.breakpoint}px$2`,
    );
  }
  if (next.cardMinWidth !== undefined) {
    updated = updated
      .replace(/(flex:\s*1\s+1\s+)\d+px/, `$1${next.cardMinWidth}px`)
      .replace(/(minmax\(\s*)\d+px/, `$1${next.cardMinWidth}px`);
  }
  if (next.flexDirection !== undefined) {
    updated = updated.replace(
      /(\.card-row\s*\{[^}]*flex-direction:\s*)(row|column)/,
      `$1${next.flexDirection}`,
    );
  }
  if (next.wrap !== undefined) {
    updated = updated.replace(
      /(flex-wrap:\s*)(wrap|nowrap)/,
      `$1${next.wrap ? 'wrap' : 'nowrap'}`,
    );
  }
  return updated;
}

export function buildStageSrcDoc(
  html: string,
  css: string,
  showOverlay: boolean,
): string {
  const overlayCss = showOverlay
    ? `
    .card-row, .grid-shell, .navbar, .card-container {
      outline: 2px dashed rgba(56, 189, 248, 0.85) !important;
      outline-offset: 4px;
      background-image: linear-gradient(to right, rgba(56, 189, 248, 0.08) 1px, transparent 1px),
                        linear-gradient(to bottom, rgba(56, 189, 248, 0.08) 1px, transparent 1px);
      background-size: 16px 16px;
    }
    .card, .box, .profile-card {
      outline: 1.5px dotted rgba(244, 114, 182, 0.85) !important;
    }
    `
    : '';

  return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<style>
  *, *::before, *::after { box-sizing: border-box; }
  html, body {
    margin: 0;
    padding: 0;
    min-height: 100%;
    background: #0f172a;
    color: #e2e8f0;
  }
  ${css}
  ${overlayCss}
</style>
</head>
<body>${html}</body>
</html>`;
}
