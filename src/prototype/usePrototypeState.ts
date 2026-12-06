// PROTOTYPE ONLY — In-memory state hook (no localStorage, no persistence).
import { useState } from 'react';
import {
  applyControlsToCss,
  BREAKPOINT_PRESETS,
  CHALLENGES,
  MODULES,
  parseControlsFromCss,
  type ModuleId,
  type VisualControlsState,
  type WorkspaceMode,
} from './mockData';

export function usePrototypeState() {
  const [mode, setMode] = useState<WorkspaceMode>('challenge');
  const [moduleId, setModuleId] = useState<ModuleId>('flexbox');
  const [challengeId, setChallengeId] = useState<string>(CHALLENGES[0].id);

  const activeModule = MODULES.find((m) => m.id === moduleId) ?? MODULES[0];
  const activeChallenge = CHALLENGES.find((c) => c.id === challengeId) ?? CHALLENGES[0];

  const [cssByKey, setCssByKey] = useState<Record<string, string>>({});
  const [sandboxHtmlByModule, setSandboxHtmlByModule] = useState<Record<string, string>>({});
  const [stageWidth, setStageWidth] = useState<number>(BREAKPOINT_PRESETS[1].width);
  const [stageHeight, setStageHeight] = useState<number>(BREAKPOINT_PRESETS[1].height);
  const [showOverlay, setShowOverlay] = useState<boolean>(false);
  const [showTargetPreview, setShowTargetPreview] = useState<boolean>(false);
  const [checkResults, setCheckResults] = useState<Record<string, boolean> | null>(null);

  const stateKey = mode === 'challenge' ? `challenge:${activeChallenge.id}` : `sandbox:${activeModule.id}`;
  const defaultCss = mode === 'challenge' ? activeChallenge.starterCss : activeModule.sandboxCss;
  const css = cssByKey[stateKey] ?? defaultCss;
  const html =
    mode === 'challenge'
      ? activeChallenge.htmlScaffold
      : (sandboxHtmlByModule[activeModule.id] ?? activeModule.sandboxHtml);

  const controls = parseControlsFromCss(css);

  const updateCss = (nextCss: string) => {
    setCssByKey((prev) => ({ ...prev, [stateKey]: nextCss }));
    setCheckResults(null);
  };

  const updateControl = (patch: Partial<VisualControlsState>) => {
    const nextCss = applyControlsToCss(css, patch);
    updateCss(nextCss);
  };

  const updateSandboxHtml = (nextHtml: string) => {
    setSandboxHtmlByModule((prev) => ({ ...prev, [activeModule.id]: nextHtml }));
  };

  const selectModule = (id: ModuleId) => {
    setModuleId(id);
    const matching = CHALLENGES.find((c) => c.moduleId === id);
    if (matching) setChallengeId(matching.id);
    setCheckResults(null);
    setShowTargetPreview(false);
  };

  const selectChallenge = (id: string) => {
    const ch = CHALLENGES.find((c) => c.id === id);
    if (!ch) return;
    setModuleId(ch.moduleId);
    setChallengeId(ch.id);
    setMode('challenge');
    setCheckResults(null);
    setShowTargetPreview(false);
  };

  const runChecks = () => {
    if (mode !== 'challenge') return;
    const results: Record<string, boolean> = {};
    for (const chk of activeChallenge.checks) {
      results[chk.id] = chk.evaluate(css, controls);
    }
    setCheckResults(results);
  };

  const resetCode = () => {
    setCssByKey((prev) => {
      const copy = { ...prev };
      delete copy[stateKey];
      return copy;
    });
    setCheckResults(null);
  };

  return {
    mode,
    setMode,
    moduleId,
    activeModule,
    activeChallenge,
    selectModule,
    selectChallenge,
    css,
    updateCss,
    html,
    updateSandboxHtml,
    controls,
    updateControl,
    stageWidth,
    stageHeight,
    setStageSize: (w: number, h: number) => {
      setStageWidth(w);
      setStageHeight(h);
    },
    showOverlay,
    setShowOverlay,
    showTargetPreview,
    setShowTargetPreview,
    checkResults,
    runChecks,
    resetCode,
  };
}

export type PrototypeStore = ReturnType<typeof usePrototypeState>;
