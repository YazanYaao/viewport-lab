import { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Code2,
  Eye,
  Grid,
  Layers,
  Monitor,
  Play,
  RotateCcw,
  Smartphone,
  Tablet,
} from 'lucide-react';
import { runChallengeChecks } from '../checks/checkRunner';
import { CHALLENGES, MODULES, SANDBOX_SCAFFOLDS } from '../curriculum/curriculum';
import type { CheckResult, ModuleId, WorkspaceMode } from '../curriculum/types';
import { CodeMirrorEditor } from '../editor/CodeMirrorEditor';
import {
  applyControlPatchToCss,
  DEFAULT_CONTROLS,
  parseVisualControls,
  type VisualControlsState,
} from '../editor/cssSync';
import { VisualControlsPanel } from '../editor/VisualControlsPanel';
import {
  loadWorkspaceState,
  saveWorkspaceState,
  WORKSPACE_STORAGE_VERSION,
} from '../persistence/workspaceStorage';
import { BREAKPOINT_PRESETS, type StageDimensions } from '../stage/breakpoints';
import { Stage } from '../stage/Stage';
import { ChallengePopover } from './ChallengePopover';

function omitKey<T>(record: Record<string, T>, key: string): Record<string, T> {
  const next = { ...record };
  delete next[key];
  return next;
}

export function StageFirstWorkspace() {
  const [initialState] = useState(loadWorkspaceState);
  const [mode, setMode] = useState<WorkspaceMode>(initialState.mode);
  const [challengeModuleId, setChallengeModuleId] = useState<ModuleId>(
    initialState.challengeModuleId,
  );
  const [challengeId, setChallengeId] = useState<string>(initialState.challengeId);
  const [sandboxModuleId, setSandboxModuleId] = useState<ModuleId>(initialState.sandboxModuleId);
  const [solvedChallengeIds, setSolvedChallengeIds] = useState<string[]>(
    initialState.solvedChallengeIds,
  );
  const [cssDrafts, setCssDrafts] = useState<Record<string, string>>(
    initialState.challengeCssDrafts,
  );
  const [sandboxCssDrafts, setSandboxCssDrafts] = useState<Record<string, string>>(
    initialState.sandboxCssDrafts,
  );
  const [sandboxHtmlDrafts, setSandboxHtmlDrafts] = useState<Record<string, string>>(
    initialState.sandboxHtmlDrafts,
  );
  const [editorTab, setEditorTab] = useState<'css' | 'html'>('css');
  const [stageSize, setStageSize] = useState<StageDimensions>(initialState.stageSize);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(true);
  const [challengeDetailsOpen, setChallengeDetailsOpen] = useState<boolean>(false);
  const [showOverlay, setShowOverlay] = useState<boolean>(initialState.showOverlay);
  const [showTargetPreview, setShowTargetPreview] = useState<boolean>(false);
  const [checkResults, setCheckResults] = useState<CheckResult[] | null>(null);
  const [isChecking, setIsChecking] = useState<boolean>(false);
  const lastValidControlsRef = useRef<Record<string, VisualControlsState>>({});

  useEffect(() => {
    saveWorkspaceState({
      version: WORKSPACE_STORAGE_VERSION,
      mode,
      challengeModuleId,
      challengeId,
      sandboxModuleId,
      solvedChallengeIds,
      challengeCssDrafts: cssDrafts,
      sandboxCssDrafts,
      sandboxHtmlDrafts,
      showOverlay,
      stageSize,
    });
  }, [
    mode,
    challengeModuleId,
    challengeId,
    sandboxModuleId,
    solvedChallengeIds,
    cssDrafts,
    sandboxCssDrafts,
    sandboxHtmlDrafts,
    showOverlay,
    stageSize,
  ]);

  const activeModuleId = mode === 'challenge' ? challengeModuleId : sandboxModuleId;

  const activeChallenge =
    CHALLENGES.find((c) => c.id === challengeId) ??
    CHALLENGES.find((c) => c.moduleId === challengeModuleId) ??
    CHALLENGES[0];

  const activeScaffold =
    SANDBOX_SCAFFOLDS.find((s) => s.moduleId === sandboxModuleId) ?? SANDBOX_SCAFFOLDS[0];

  const moduleChallenges = CHALLENGES.filter((c) => c.moduleId === challengeModuleId);

  const activeCss =
    mode === 'challenge'
      ? (cssDrafts[activeChallenge.id] ?? activeChallenge.starterCss)
      : (sandboxCssDrafts[activeScaffold.moduleId] ?? activeScaffold.starterCss);

  const activeHtml =
    mode === 'challenge'
      ? activeChallenge.htmlScaffold
      : (sandboxHtmlDrafts[activeScaffold.moduleId] ?? activeScaffold.htmlScaffold);

  const stageCss =
    mode === 'challenge' && showTargetPreview ? activeChallenge.targetCss : activeCss;

  const workspaceItemKey =
    mode === 'challenge'
      ? `challenge:${activeChallenge.id}`
      : `sandbox:${activeScaffold.moduleId}`;

  const fallbackControls = lastValidControlsRef.current[workspaceItemKey] ?? DEFAULT_CONTROLS;
  const { controls, diagnostics } = parseVisualControls(activeCss, fallbackControls);
  const hasSyntaxError = diagnostics.length > 0;
  if (!hasSyntaxError) {
    lastValidControlsRef.current[workspaceItemKey] = controls;
  }

  const passedCount = checkResults ? checkResults.filter((r) => r.passed).length : 0;
  const activeChallengeSolved = solvedChallengeIds.includes(activeChallenge.id);

  const handleSelectModule = (nextModuleId: ModuleId) => {
    if (mode === 'sandbox') {
      setSandboxModuleId(nextModuleId);
      return;
    }
    setChallengeModuleId(nextModuleId);
    const firstChallenge = CHALLENGES.find((c) => c.moduleId === nextModuleId);
    if (firstChallenge) {
      setChallengeId(firstChallenge.id);
    }
    setCheckResults(null);
    setShowTargetPreview(false);
  };

  const handleSelectChallenge = (nextChallengeId: string) => {
    const found = CHALLENGES.find((c) => c.id === nextChallengeId);
    if (!found) return;
    setChallengeModuleId(found.moduleId);
    setChallengeId(found.id);
    setCheckResults(null);
    setShowTargetPreview(false);
  };

  const handleModeChange = (nextMode: WorkspaceMode) => {
    setMode(nextMode);
    if (nextMode === 'sandbox') {
      setShowTargetPreview(false);
      setChallengeDetailsOpen(false);
    }
  };

  const handleCssChange = (nextCss: string) => {
    if (mode === 'challenge') {
      setCssDrafts((prev) => ({ ...prev, [activeChallenge.id]: nextCss }));
      setCheckResults(null);
    } else {
      setSandboxCssDrafts((prev) => ({ ...prev, [activeScaffold.moduleId]: nextCss }));
    }
  };

  const handleHtmlChange = (nextHtml: string) => {
    if (mode !== 'sandbox') return;
    setSandboxHtmlDrafts((prev) => ({ ...prev, [activeScaffold.moduleId]: nextHtml }));
  };

  const handleControlPatch = (patch: Partial<VisualControlsState>) => {
    handleCssChange(applyControlPatchToCss(activeCss, patch));
  };

  const handleReset = () => {
    if (mode === 'challenge') {
      setCssDrafts((prev) => omitKey(prev, activeChallenge.id));
      setCheckResults(null);
    } else {
      setSandboxCssDrafts((prev) => omitKey(prev, activeScaffold.moduleId));
      setSandboxHtmlDrafts((prev) => omitKey(prev, activeScaffold.moduleId));
    }
  };

  const handleRunChecks = async () => {
    if (mode !== 'challenge') return;
    setIsChecking(true);
    try {
      const results = await runChallengeChecks(
        activeChallenge.htmlScaffold,
        activeCss,
        activeChallenge.checks,
      );
      setCheckResults(results);
      setChallengeDetailsOpen(true);

      if (results.length > 0 && results.every((r) => r.passed)) {
        setSolvedChallengeIds((prev) =>
          prev.includes(activeChallenge.id) ? prev : [...prev, activeChallenge.id],
        );
      }
    } finally {
      setIsChecking(false);
    }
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
              value={activeModuleId}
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

            <div className="flex items-center gap-0.5 rounded-full bg-slate-950 p-0.5">
              <button
                type="button"
                aria-pressed={mode === 'challenge'}
                onClick={() => handleModeChange('challenge')}
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-colors ${
                  mode === 'challenge'
                    ? 'bg-sky-500/20 text-sky-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Challenge
              </button>
              <button
                type="button"
                aria-pressed={mode === 'sandbox'}
                onClick={() => handleModeChange('sandbox')}
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-colors ${
                  mode === 'sandbox'
                    ? 'bg-amber-500/20 text-amber-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Sandbox
              </button>
            </div>

            {mode === 'challenge' ? (
              <>
                <button
                  type="button"
                  onClick={() => setChallengeDetailsOpen(!challengeDetailsOpen)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-slate-800 px-2.5 py-0.5 text-[11px] text-slate-200 hover:bg-slate-700"
                >
                  {activeChallengeSolved && <span className="text-emerald-400">✓</span>}
                  <span>{activeChallenge.title}</span>
                  {checkResults && (
                    <span
                      className={`font-mono ${
                        passedCount === checkResults.length ? 'text-emerald-400' : 'text-amber-300'
                      }`}
                    >
                      {passedCount}/{checkResults.length}
                    </span>
                  )}
                </button>
                <span
                  data-testid="solved-count"
                  className="font-mono text-[10px] text-slate-400"
                >
                  {solvedChallengeIds.length}/{CHALLENGES.length} solved
                </span>
              </>
            ) : (
              <select
                aria-label="Select Scaffold"
                value={activeScaffold.moduleId}
                onChange={(e) => setSandboxModuleId(e.target.value as ModuleId)}
                className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[11px] text-amber-200 focus:outline-none"
              >
                {SANDBOX_SCAFFOLDS.map((scaffold) => (
                  <option key={scaffold.moduleId} value={scaffold.moduleId} className="bg-slate-900">
                    {scaffold.title}
                  </option>
                ))}
              </select>
            )}
          </div>

          {mode === 'challenge' && challengeDetailsOpen && (
            <ChallengePopover
              challenge={activeChallenge}
              moduleChallenges={moduleChallenges}
              solvedChallengeIds={solvedChallengeIds}
              checkResults={checkResults}
              passedCount={passedCount}
              onSelectChallenge={handleSelectChallenge}
            />
          )}
        </div>

        {/* Floating Breakpoint Presets, Overlay & Challenge Actions Dock */}
        <div className="pointer-events-auto flex items-center gap-1.5 rounded-full border border-slate-700/80 bg-slate-900/95 px-2.5 py-1.5 shadow-xl backdrop-blur">
          <div role="group" aria-label="Breakpoint presets" className="flex items-center gap-1">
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

          <span className="mx-0.5 h-4 w-px bg-slate-700" />

          <button
            type="button"
            aria-pressed={showOverlay}
            onClick={() => setShowOverlay(!showOverlay)}
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs transition-colors ${
              showOverlay
                ? 'bg-sky-500/20 font-semibold text-sky-300'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Grid className="h-3.5 w-3.5" />
            <span>Overlay</span>
          </button>

          {mode === 'challenge' && (
            <>
              <button
                type="button"
                aria-pressed={showTargetPreview}
                onClick={() => setShowTargetPreview(!showTargetPreview)}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs transition-colors ${
                  showTargetPreview
                    ? 'bg-emerald-500/20 font-semibold text-emerald-300'
                    : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                <Eye className="h-3.5 w-3.5" />
                <span>Target Preview</span>
              </button>

              <button
                type="button"
                disabled={isChecking}
                onClick={() => void handleRunChecks()}
                className="inline-flex items-center gap-1 rounded-full bg-emerald-400 px-3 py-1 text-xs font-semibold text-slate-950 hover:bg-emerald-300 disabled:opacity-60"
              >
                <Play className="h-3 w-3 fill-current" />
                <span>{isChecking ? 'Checking…' : 'Check Solution'}</span>
              </button>
            </>
          )}
        </div>
      </header>

      {/* Stage-First Workspace */}
      <main className="flex min-h-0 flex-1 items-start overflow-auto px-6 py-4">
        <div className="mx-auto w-fit">
          <Stage
            html={activeHtml}
            css={stageCss}
            width={stageSize.width}
            height={stageSize.height}
            showOverlay={showOverlay}
            onResize={setStageSize}
          />
        </div>
      </main>

      {/* Collapsible Bottom Workbench Drawer */}
      <section className="z-10 shrink-0 border-t border-slate-800 bg-slate-900/95 backdrop-blur">
        <div className="flex items-center justify-between border-b border-slate-800/80 px-4 py-1.5">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(!drawerOpen)}
              className="inline-flex items-center gap-2 text-xs font-semibold text-slate-300 hover:text-white"
            >
              {drawerOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
              <Code2 className="h-3.5 w-3.5 text-sky-400" />
              <span>Workbench</span>
            </button>

            <div role="tablist" aria-label="Editor tabs" className="flex items-center gap-1 text-[11px]">
              <button
                type="button"
                role="tab"
                aria-selected={editorTab === 'css'}
                onClick={() => setEditorTab('css')}
                className={`rounded px-2 py-0.5 font-mono transition-colors ${
                  editorTab === 'css'
                    ? 'bg-slate-800 text-sky-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                CSS
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={editorTab === 'html'}
                onClick={() => setEditorTab('html')}
                className={`rounded px-2 py-0.5 font-mono transition-colors ${
                  editorTab === 'html'
                    ? 'bg-slate-800 text-amber-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {mode === 'challenge' ? 'HTML (Read-Only)' : 'HTML'}
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-slate-200"
          >
            <RotateCcw className="h-3 w-3" />
            <span>{mode === 'challenge' ? 'Reset CSS' : 'Reset'}</span>
          </button>
        </div>

        {drawerOpen && (
          <div className="grid h-56 grid-cols-12 gap-4 p-3">
            <div className="col-span-4 min-h-0">
              <VisualControlsPanel
                controls={controls}
                hasSyntaxError={hasSyntaxError}
                onPatch={handleControlPatch}
              />
            </div>
            <div className="col-span-8 min-h-0">
              {editorTab === 'css' ? (
                <CodeMirrorEditor
                  key={`${workspaceItemKey}:css`}
                  language="css"
                  value={activeCss}
                  onChange={handleCssChange}
                  ariaLabel="CSS Editor"
                  testId="codemirror-css-editor"
                  diagnosticMessage={diagnostics[0]?.message}
                />
              ) : (
                <CodeMirrorEditor
                  key={`${workspaceItemKey}:html`}
                  language="html"
                  value={activeHtml}
                  onChange={handleHtmlChange}
                  readOnly={mode === 'challenge'}
                  ariaLabel="HTML Editor"
                  testId="codemirror-html-editor"
                />
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
