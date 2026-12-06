// PROTOTYPE ONLY — Variant B: Stage-First Full-Canvas with Collapsible Bottom Drawer
import { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Eye,
  Grid,
  Layers,
  Monitor,
  Play,
  RotateCcw,
  Sliders,
  Smartphone,
  Tablet,
} from 'lucide-react';
import { BREAKPOINT_PRESETS, CHALLENGES, MODULES } from './mockData';
import { StageIframe } from './StageIframe';
import type { PrototypeStore } from './usePrototypeState';

export function VariantB({ store }: { store: PrototypeStore }) {
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [challengePopoverOpen, setChallengePopoverOpen] = useState(false);

  const activeStageCss =
    store.mode === 'challenge' && store.showTargetPreview
      ? store.activeChallenge.targetCss
      : store.css;

  const passedCount = store.checkResults
    ? Object.values(store.checkResults).filter(Boolean).length
    : 0;

  return (
    <div
      className="relative flex h-screen w-screen flex-col overflow-hidden bg-slate-950 text-slate-100"
      style={{
        backgroundImage: 'radial-gradient(rgba(148,163,184,0.14) 1px, transparent 1px)',
        backgroundSize: '20px 20px',
      }}
    >
      {/* Floating Top HUD */}
      <div className="pointer-events-none z-20 flex flex-wrap items-start justify-between gap-3 p-4">
        {/* Left Floating Challenge / Module Pill */}
        <div className="pointer-events-auto relative">
          <div className="flex items-center gap-2 rounded-full border border-slate-700/80 bg-slate-900/95 px-3.5 py-1.5 shadow-xl backdrop-blur">
            <Layers className="h-4 w-4 text-sky-400" />
            <select
              aria-label="Select Module"
              value={store.moduleId}
              onChange={(e) => store.selectModule(e.target.value as typeof store.moduleId)}
              className="bg-transparent text-xs font-semibold text-slate-100 focus:outline-none"
            >
              {MODULES.map((m) => (
                <option key={m.id} value={m.id} className="bg-slate-900">
                  {m.name}
                </option>
              ))}
            </select>

            <span className="text-slate-700">|</span>

            <button
              type="button"
              onClick={() =>
                store.setMode(store.mode === 'challenge' ? 'sandbox' : 'challenge')
              }
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                store.mode === 'challenge'
                  ? 'bg-sky-500/20 text-sky-300'
                  : 'bg-amber-500/20 text-amber-300'
              }`}
            >
              {store.mode === 'challenge' ? 'Challenge' : 'Sandbox'}
            </button>

            {store.mode === 'challenge' && (
              <button
                type="button"
                onClick={() => setChallengePopoverOpen(!challengePopoverOpen)}
                className="inline-flex items-center gap-1 rounded-full bg-slate-800 px-2.5 py-0.5 text-[11px] text-slate-200 hover:bg-slate-700"
              >
                <span>{store.activeChallenge.title}</span>
                {store.checkResults && (
                  <span className="font-mono text-emerald-400">
                    ({passedCount}/{store.activeChallenge.checks.length})
                  </span>
                )}
              </button>
            )}
          </div>

          {/* Floating Challenge Prompt & Checks Card */}
          {challengePopoverOpen && store.mode === 'challenge' && (
            <div className="mt-2 w-80 rounded-xl border border-slate-700 bg-slate-900/95 p-4 shadow-2xl backdrop-blur">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold text-sky-300">
                  {store.activeChallenge.title}
                </span>
                <select
                  aria-label="Switch Challenge"
                  value={store.activeChallenge.id}
                  onChange={(e) => store.selectChallenge(e.target.value)}
                  className="rounded border border-slate-700 bg-slate-950 px-2 py-0.5 text-[11px] text-slate-300"
                >
                  {CHALLENGES.map((ch) => (
                    <option key={ch.id} value={ch.id}>
                      {ch.title}
                    </option>
                  ))}
                </select>
              </div>
              <p className="mb-3 text-xs leading-relaxed text-slate-400">
                {store.activeChallenge.goal}
              </p>
              <ul className="space-y-1.5">
                {store.activeChallenge.checks.map((chk) => {
                  const status = store.checkResults?.[chk.id];
                  return (
                    <li key={chk.id} className="flex items-start gap-2 text-[11px] text-slate-300">
                      {status === true ? (
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                      ) : (
                        <Circle
                          className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                            status === false ? 'text-rose-400' : 'text-slate-600'
                          }`}
                        />
                      )}
                      <span>{chk.label}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>

        {/* Center Floating Stage & Breakpoint Dock */}
        <div className="pointer-events-auto flex items-center gap-1.5 rounded-full border border-slate-700/80 bg-slate-900/95 px-2.5 py-1.5 shadow-xl backdrop-blur">
          {BREAKPOINT_PRESETS.map((preset) => {
            const Icon =
              preset.id === 'mobile'
                ? Smartphone
                : preset.id === 'tablet'
                  ? Tablet
                  : Monitor;
            const active = store.stageWidth === preset.width;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => store.setStageSize(preset.width, preset.height)}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs transition-colors ${
                  active
                    ? 'bg-sky-500 text-slate-950 font-semibold'
                    : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{preset.label}</span>
                <span className="font-mono text-[10px] opacity-75">{preset.width}</span>
              </button>
            );
          })}

          <span className="mx-1 h-4 w-px bg-slate-700" />

          <button
            type="button"
            onClick={() => store.setShowOverlay(!store.showOverlay)}
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs ${
              store.showOverlay ? 'bg-sky-500/20 text-sky-300' : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Grid className="h-3.5 w-3.5" />
            Overlay
          </button>

          {store.mode === 'challenge' && (
            <>
              <button
                type="button"
                onClick={() => store.setShowTargetPreview(!store.showTargetPreview)}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs ${
                  store.showTargetPreview
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                <Eye className="h-3.5 w-3.5" />
                Target
              </button>
              <button
                type="button"
                onClick={store.runChecks}
                className="inline-flex items-center gap-1 rounded-full bg-emerald-400 px-3 py-1 text-xs font-semibold text-slate-950 hover:bg-emerald-300"
              >
                <Play className="h-3 w-3 fill-current" />
                Check
              </button>
            </>
          )}
        </div>
      </div>

      {/* Full-Width Open Stage Canvas */}
      <div className="flex min-h-0 flex-1 items-start justify-center overflow-auto px-6 py-4">
        <StageIframe
          html={store.html}
          css={activeStageCss}
          width={store.stageWidth}
          height={store.stageHeight}
          onResize={store.setStageSize}
          showOverlay={store.showOverlay}
          label={store.showTargetPreview ? 'Target Preview (Reference)' : 'Full-Canvas Stage'}
        />
      </div>

      {/* Collapsible Bottom Workbench Drawer */}
      <section className="z-10 shrink-0 border-t border-slate-800 bg-slate-900/95 backdrop-blur pb-14">
        <div className="flex items-center justify-between border-b border-slate-800/80 px-4 py-1.5">
          <button
            type="button"
            onClick={() => setDrawerOpen(!drawerOpen)}
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-300 hover:text-white"
          >
            {drawerOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
            <span>Workbench Drawer (Visual Controls + CSS)</span>
            <span className="font-mono text-[11px] text-sky-400">
              {store.stageWidth}×{store.stageHeight}
            </span>
          </button>

          <button
            type="button"
            onClick={store.resetCode}
            className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-slate-200"
          >
            <RotateCcw className="h-3 w-3" />
            Reset CSS
          </button>
        </div>

        {drawerOpen && (
          <div className="grid h-56 grid-cols-12 gap-4 p-3">
            {/* Visual Sliders */}
            <div className="col-span-4 space-y-2.5 overflow-y-auto rounded-lg border border-slate-800 bg-slate-950/70 p-3 text-xs">
              <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                <Sliders className="h-3.5 w-3.5 text-sky-400" />
                Visual Controls
              </div>
              <label className="block">
                <div className="flex justify-between text-slate-300">
                  <span>Gap</span>
                  <span className="font-mono text-sky-300">{store.controls.gap}px</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={40}
                  step={2}
                  value={store.controls.gap}
                  onChange={(e) => store.updateControl({ gap: Number(e.target.value) })}
                  className="w-full accent-sky-400"
                />
              </label>
              <label className="block">
                <div className="flex justify-between text-slate-300">
                  <span>Card Min Basis</span>
                  <span className="font-mono text-sky-300">{store.controls.cardMinWidth}px</span>
                </div>
                <input
                  type="range"
                  min={120}
                  max={360}
                  step={10}
                  value={store.controls.cardMinWidth}
                  onChange={(e) =>
                    store.updateControl({ cardMinWidth: Number(e.target.value) })
                  }
                  className="w-full accent-sky-400"
                />
              </label>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-300">flex-wrap</span>
                <button
                  type="button"
                  onClick={() => store.updateControl({ wrap: !store.controls.wrap })}
                  className={`rounded px-2 py-0.5 font-mono text-[11px] ${
                    store.controls.wrap
                      ? 'bg-sky-500/20 text-sky-300'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {store.controls.wrap ? 'wrap' : 'nowrap'}
                </button>
              </div>
            </div>

            {/* Live CSS (and Sandbox HTML) */}
            <div className={`flex gap-3 ${store.mode === 'sandbox' ? 'col-span-8' : 'col-span-8'}`}>
              <textarea
                aria-label="CSS Editor"
                value={store.css}
                onChange={(e) => store.updateCss(e.target.value)}
                spellCheck={false}
                className="h-full flex-1 resize-none rounded-lg border border-slate-800 bg-slate-950 p-3 font-mono text-xs text-slate-200 focus:border-sky-500 focus:outline-none"
              />
              {store.mode === 'sandbox' && (
                <textarea
                  aria-label="Sandbox HTML Editor"
                  value={store.html}
                  onChange={(e) => store.updateSandboxHtml(e.target.value)}
                  spellCheck={false}
                  className="h-full w-1/3 resize-none rounded-lg border border-slate-800 bg-slate-950 p-3 font-mono text-xs text-amber-100 focus:border-amber-500 focus:outline-none"
                />
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
