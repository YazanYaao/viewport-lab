import { useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Code2,
  Layers,
  Monitor,
  RotateCcw,
  Smartphone,
  Tablet,
} from 'lucide-react';
import { CHALLENGES, MODULES } from '../curriculum/curriculum';
import type { ModuleId } from '../curriculum/types';
import { CodeMirrorCssEditor } from '../editor/CodeMirrorCssEditor';
import {
  applyControlPatchToCss,
  DEFAULT_CONTROLS,
  findCssSyntaxDiagnostics,
  parseVisualControls,
  type VisualControlsState,
} from '../editor/cssSync';
import { VisualControlsPanel } from '../editor/VisualControlsPanel';
import { BREAKPOINT_PRESETS, type StageDimensions } from '../stage/breakpoints';
import { Stage } from '../stage/Stage';

const INITIAL_PRESET = BREAKPOINT_PRESETS[1];

export function StageFirstWorkspace() {
  const [moduleId, setModuleId] = useState<ModuleId>('flexbox');
  const [challengeId, setChallengeId] = useState<string>(CHALLENGES[0].id);
  const [cssDrafts, setCssDrafts] = useState<Record<string, string>>({});
  const [stageSize, setStageSize] = useState<StageDimensions>({
    width: INITIAL_PRESET.width,
    height: INITIAL_PRESET.height,
  });
  const [drawerOpen, setDrawerOpen] = useState<boolean>(true);
  const [challengeDetailsOpen, setChallengeDetailsOpen] = useState<boolean>(false);
  const lastValidControlsRef = useRef<Record<string, VisualControlsState>>({});

  const activeChallenge =
    CHALLENGES.find((c) => c.id === challengeId) ??
    CHALLENGES.find((c) => c.moduleId === moduleId) ??
    CHALLENGES[0];

  const moduleChallenges = CHALLENGES.filter((c) => c.moduleId === moduleId);
  const activeCss = cssDrafts[activeChallenge.id] ?? activeChallenge.starterCss;

  const fallbackControls =
    lastValidControlsRef.current[activeChallenge.id] ?? DEFAULT_CONTROLS;
  const parsedControls = parseVisualControls(activeCss, fallbackControls);
  if (!parsedControls.hasErrors) {
    lastValidControlsRef.current[activeChallenge.id] = parsedControls.controls;
  }
  const diagnostics = parsedControls.hasErrors ? findCssSyntaxDiagnostics(activeCss) : [];

  const handleSelectModule = (nextModuleId: ModuleId) => {
    setModuleId(nextModuleId);
    const firstChallenge = CHALLENGES.find((c) => c.moduleId === nextModuleId);
    if (firstChallenge) {
      setChallengeId(firstChallenge.id);
    }
  };

  const handleSelectChallenge = (nextChallengeId: string) => {
    const found = CHALLENGES.find((c) => c.id === nextChallengeId);
    if (!found) return;
    setModuleId(found.moduleId);
    setChallengeId(found.id);
  };

  const handleCssChange = (nextCss: string) => {
    setCssDrafts((prev) => ({ ...prev, [activeChallenge.id]: nextCss }));
  };

  const handleControlPatch = (patch: Partial<VisualControlsState>) => {
    const nextCss = applyControlPatchToCss(activeCss, patch);
    handleCssChange(nextCss);
  };

  const handleResetCss = () => {
    setCssDrafts((prev) => {
      const next = { ...prev };
      delete next[activeChallenge.id];
      return next;
    });
  };

  return (
    <div
      className="relative flex h-screen w-screen flex-col overflow-hidden bg-slate-950 text-slate-100"
      style={{
        backgroundImage: 'radial-gradient(rgba(148,163,184,0.14) 1px, transparent 1px)',
        backgroundSize: '20px 20px',
      }}
    >
      {/* Floating Top HUD */}
      <header className="pointer-events-none z-20 flex flex-wrap items-start justify-between gap-3 p-4">
        <div className="pointer-events-auto relative">
          <div className="flex items-center gap-2 rounded-full border border-slate-700/80 bg-slate-900/95 px-3.5 py-1.5 shadow-xl backdrop-blur">
            <Layers className="h-4 w-4 text-sky-400" />
            <span className="text-xs font-bold tracking-tight text-slate-200">viewport-lab</span>
            <span className="text-slate-700">|</span>
            <select
              aria-label="Select Module"
              value={moduleId}
              onChange={(e) => handleSelectModule(e.target.value as ModuleId)}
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
              onClick={() => setChallengeDetailsOpen(!challengeDetailsOpen)}
              className="inline-flex items-center gap-1 rounded-full bg-slate-800 px-2.5 py-0.5 text-[11px] text-slate-200 hover:bg-slate-700"
            >
              <span>{activeChallenge.title}</span>
            </button>
          </div>

          {challengeDetailsOpen && (
            <div className="mt-2 w-80 rounded-xl border border-slate-700 bg-slate-900/95 p-4 shadow-2xl backdrop-blur">
              <div className="mb-2 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-sky-300">
                    {activeChallenge.title}
                  </span>
                  <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300">
                    {activeChallenge.difficulty}
                  </span>
                </div>
                <select
                  aria-label="Select Challenge"
                  value={activeChallenge.id}
                  onChange={(e) => handleSelectChallenge(e.target.value)}
                  className="rounded border border-slate-700 bg-slate-950 px-2 py-0.5 text-[11px] text-slate-300"
                >
                  {moduleChallenges.map((ch) => (
                    <option key={ch.id} value={ch.id}>
                      {ch.title}
                    </option>
                  ))}
                </select>
              </div>
              <p className="mb-2 text-xs leading-relaxed text-slate-300">
                {activeChallenge.summary}
              </p>
              <p className="rounded-lg border border-sky-500/20 bg-sky-500/5 p-2.5 text-[11px] leading-relaxed text-sky-100">
                <strong className="font-semibold text-sky-300">Goal:</strong> {activeChallenge.goal}
              </p>
            </div>
          )}
        </div>

        {/* Floating Breakpoint Presets Dock */}
        <div
          role="group"
          aria-label="Breakpoint presets"
          className="pointer-events-auto flex items-center gap-1 rounded-full border border-slate-700/80 bg-slate-900/95 px-2.5 py-1.5 shadow-xl backdrop-blur"
        >
          {BREAKPOINT_PRESETS.map((preset) => {
            const Icon =
              preset.id === 'mobile'
                ? Smartphone
                : preset.id === 'tablet'
                  ? Tablet
                  : Monitor;
            const active = stageSize.width === preset.width;
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={active}
                onClick={() => setStageSize({ width: preset.width, height: preset.height })}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs transition-colors ${
                  active
                    ? 'bg-sky-500 font-semibold text-slate-950'
                    : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{preset.label}</span>
                <span className="font-mono text-[10px] opacity-75">{preset.width}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* Stage-First Workspace */}
      <main className="flex min-h-0 flex-1 items-start overflow-auto px-6 py-4">
        <div className="mx-auto w-fit">
          <Stage
            html={activeChallenge.htmlScaffold}
            css={activeCss}
            width={stageSize.width}
            height={stageSize.height}
            onResize={setStageSize}
          />
        </div>
      </main>

      {/* Collapsible Bottom CSS Workbench Drawer */}
      <section className="z-10 shrink-0 border-t border-slate-800 bg-slate-900/95 backdrop-blur">
        <div className="flex items-center justify-between border-b border-slate-800/80 px-4 py-1.5">
          <button
            type="button"
            onClick={() => setDrawerOpen(!drawerOpen)}
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-300 hover:text-white"
          >
            {drawerOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
            <Code2 className="h-3.5 w-3.5 text-sky-400" />
            <span>Workbench (Visual Controls + CSS Editor)</span>
          </button>

          <button
            type="button"
            onClick={handleResetCss}
            className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-slate-200"
          >
            <RotateCcw className="h-3 w-3" />
            Reset CSS
          </button>
        </div>

        {drawerOpen && (
          <div className="grid h-56 grid-cols-12 gap-4 p-3">
            <div className="col-span-4 min-h-0">
              <VisualControlsPanel
                controls={parsedControls.controls}
                hasSyntaxError={parsedControls.hasErrors}
                onPatch={handleControlPatch}
              />
            </div>
            <div className="col-span-8 min-h-0">
              <CodeMirrorCssEditor
                value={activeCss}
                onChange={handleCssChange}
                hasSyntaxError={parsedControls.hasErrors}
                diagnosticMessage={diagnostics[0]?.message}
              />
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
