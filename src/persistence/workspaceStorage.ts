import { CHALLENGES, MODULES } from '../curriculum/curriculum';
import type { ModuleId, WorkspaceMode } from '../curriculum/types';
import {
  BREAKPOINT_PRESETS,
  clampStageDimensions,
  type StageDimensions,
} from '../stage/breakpoints';

export const WORKSPACE_STORAGE_KEY = 'viewport-lab:workspace:v1';
export const WORKSPACE_STORAGE_VERSION = 1;

export interface StorageLike {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
}

export interface PersistedWorkspaceState {
  version: 1;
  mode: WorkspaceMode;
  challengeModuleId: ModuleId;
  challengeId: string;
  sandboxModuleId: ModuleId;
  solvedChallengeIds: string[];
  challengeCssDrafts: Record<string, string>;
  sandboxCssDrafts: Record<string, string>;
  sandboxHtmlDrafts: Record<string, string>;
  showOverlay: boolean;
  stageSize: StageDimensions;
}

const VALID_MODULE_IDS = new Set<string>(MODULES.map((m) => m.id));
const VALID_CHALLENGE_IDS = new Set<string>(CHALLENGES.map((c) => c.id));
const DEFAULT_STAGE = BREAKPOINT_PRESETS[1];

export const DEFAULT_WORKSPACE_STATE: PersistedWorkspaceState = {
  version: WORKSPACE_STORAGE_VERSION,
  mode: 'challenge',
  challengeModuleId: 'flexbox',
  challengeId: CHALLENGES[0].id,
  sandboxModuleId: 'flexbox',
  solvedChallengeIds: [],
  challengeCssDrafts: {},
  sandboxCssDrafts: {},
  sandboxHtmlDrafts: {},
  showOverlay: false,
  stageSize: { width: DEFAULT_STAGE.width, height: DEFAULT_STAGE.height },
};

function resolveDefaultStorage(): StorageLike | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function sanitizeDraftMap(raw: unknown, allowedKeys: Set<string>): Record<string, string> {
  if (!isPlainRecord(raw)) return {};
  const result: Record<string, string> = {};
  for (const [key, val] of Object.entries(raw)) {
    if (allowedKeys.has(key) && typeof val === 'string') {
      result[key] = val;
    }
  }
  return result;
}

function sanitizeStageSize(raw: unknown): StageDimensions {
  if (!isPlainRecord(raw)) return DEFAULT_WORKSPACE_STATE.stageSize;
  const width = raw.width;
  const height = raw.height;
  if (
    typeof width !== 'number' ||
    typeof height !== 'number' ||
    !Number.isFinite(width) ||
    !Number.isFinite(height)
  ) {
    return DEFAULT_WORKSPACE_STATE.stageSize;
  }
  return clampStageDimensions({ width, height });
}

export function loadWorkspaceState(storage: StorageLike | null = resolveDefaultStorage()): PersistedWorkspaceState {
  if (!storage) return DEFAULT_WORKSPACE_STATE;

  let raw: string | null = null;
  try {
    raw = storage.getItem(WORKSPACE_STORAGE_KEY);
  } catch {
    return DEFAULT_WORKSPACE_STATE;
  }
  if (!raw) return DEFAULT_WORKSPACE_STATE;

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return DEFAULT_WORKSPACE_STATE;
  }

  if (!isPlainRecord(parsed) || parsed.version !== WORKSPACE_STORAGE_VERSION) {
    return DEFAULT_WORKSPACE_STATE;
  }

  const mode: WorkspaceMode =
    parsed.mode === 'sandbox' || parsed.mode === 'challenge'
      ? parsed.mode
      : DEFAULT_WORKSPACE_STATE.mode;

  const challengeModuleId: ModuleId =
    typeof parsed.challengeModuleId === 'string' && VALID_MODULE_IDS.has(parsed.challengeModuleId)
      ? (parsed.challengeModuleId as ModuleId)
      : DEFAULT_WORKSPACE_STATE.challengeModuleId;

  const matchingChallenge =
    typeof parsed.challengeId === 'string'
      ? CHALLENGES.find((c) => c.id === parsed.challengeId)
      : undefined;
  const fallbackChallenge =
    CHALLENGES.find((c) => c.moduleId === challengeModuleId) ?? CHALLENGES[0];
  const challengeId = matchingChallenge ? matchingChallenge.id : fallbackChallenge.id;
  const resolvedChallengeModuleId = matchingChallenge
    ? matchingChallenge.moduleId
    : challengeModuleId;

  const sandboxModuleId: ModuleId =
    typeof parsed.sandboxModuleId === 'string' && VALID_MODULE_IDS.has(parsed.sandboxModuleId)
      ? (parsed.sandboxModuleId as ModuleId)
      : DEFAULT_WORKSPACE_STATE.sandboxModuleId;

  const solvedChallengeIds = Array.isArray(parsed.solvedChallengeIds)
    ? Array.from(
        new Set(
          parsed.solvedChallengeIds.filter(
            (id): id is string => typeof id === 'string' && VALID_CHALLENGE_IDS.has(id),
          ),
        ),
      )
    : [];

  return {
    version: WORKSPACE_STORAGE_VERSION,
    mode,
    challengeModuleId: resolvedChallengeModuleId,
    challengeId,
    sandboxModuleId,
    solvedChallengeIds,
    challengeCssDrafts: sanitizeDraftMap(parsed.challengeCssDrafts, VALID_CHALLENGE_IDS),
    sandboxCssDrafts: sanitizeDraftMap(parsed.sandboxCssDrafts, VALID_MODULE_IDS),
    sandboxHtmlDrafts: sanitizeDraftMap(parsed.sandboxHtmlDrafts, VALID_MODULE_IDS),
    showOverlay: typeof parsed.showOverlay === 'boolean' ? parsed.showOverlay : false,
    stageSize: sanitizeStageSize(parsed.stageSize),
  };
}

export function saveWorkspaceState(
  state: PersistedWorkspaceState,
  storage: StorageLike | null = resolveDefaultStorage(),
): void {
  if (!storage) return;
  try {
    storage.setItem(
      WORKSPACE_STORAGE_KEY,
      JSON.stringify({ ...state, version: WORKSPACE_STORAGE_VERSION }),
    );
  } catch {
    // Ignore storage quota or security errors without disrupting the workspace.
  }
}
