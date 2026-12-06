import { describe, expect, it } from 'vitest';
import {
  DEFAULT_WORKSPACE_STATE,
  loadWorkspaceState,
  saveWorkspaceState,
  WORKSPACE_STORAGE_KEY,
  type StorageLike,
} from './workspaceStorage';

function createMemoryStorage(initial: Record<string, string> = {}): StorageLike {
  const store = new Map<string, string>(Object.entries(initial));
  return {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => {
      store.set(key, value);
    },
  };
}

describe('versioned workspace localStorage persistence', () => {
  it('round-trips solved Challenges, drafts, active selections, Overlay state, and clamped Stage size', () => {
    const storage = createMemoryStorage();

    saveWorkspaceState(
      {
        version: 1,
        mode: 'sandbox',
        challengeModuleId: 'grid',
        challengeId: 'grid-auto-fit',
        sandboxModuleId: 'fluid-units',
        solvedChallengeIds: ['flexbox-card-row', 'grid-auto-fit'],
        challengeCssDrafts: { 'grid-auto-fit': '.card-grid { gap: 24px; }' },
        sandboxCssDrafts: { 'fluid-units': '.fluid-hero { padding: 32px; }' },
        sandboxHtmlDrafts: { 'fluid-units': '<section>Saved HTML</section>' },
        showOverlay: true,
        stageSize: { width: 1280, height: 600 },
      },
      storage,
    );

    const loaded = loadWorkspaceState(storage);
    expect(loaded).toEqual({
      version: 1,
      mode: 'sandbox',
      challengeModuleId: 'grid',
      challengeId: 'grid-auto-fit',
      sandboxModuleId: 'fluid-units',
      solvedChallengeIds: ['flexbox-card-row', 'grid-auto-fit'],
      challengeCssDrafts: { 'grid-auto-fit': '.card-grid { gap: 24px; }' },
      sandboxCssDrafts: { 'fluid-units': '.fluid-hero { padding: 32px; }' },
      sandboxHtmlDrafts: { 'fluid-units': '<section>Saved HTML</section>' },
      showOverlay: true,
      stageSize: { width: 1280, height: 600 },
    });
  });

  it('recovers gracefully from corrupt JSON, outdated versions, unknown IDs, and out-of-bounds Stage sizes', () => {
    expect(
      loadWorkspaceState(createMemoryStorage({ [WORKSPACE_STORAGE_KEY]: '{not-valid-json' })),
    ).toEqual(DEFAULT_WORKSPACE_STATE);

    expect(
      loadWorkspaceState(
        createMemoryStorage({
          [WORKSPACE_STORAGE_KEY]: JSON.stringify({ version: 99, mode: 'sandbox' }),
        }),
      ),
    ).toEqual(DEFAULT_WORKSPACE_STATE);

    const sanitized = loadWorkspaceState(
      createMemoryStorage({
        [WORKSPACE_STORAGE_KEY]: JSON.stringify({
          version: 1,
          mode: 'unknown-mode',
          challengeModuleId: 'nonexistent-mod',
          challengeId: 'nonexistent-challenge',
          sandboxModuleId: 'bad-sandbox',
          solvedChallengeIds: ['flexbox-card-row', 'flexbox-card-row', 'ghost-id'],
          challengeCssDrafts: { 'flexbox-card-row': '.a {}', 'ghost-id': '.b {}' },
          sandboxCssDrafts: { grid: '.g {}', invalid: '.x {}' },
          sandboxHtmlDrafts: { grid: '<div/>', invalid: 123 },
          showOverlay: 'yes',
          stageSize: { width: 50, height: 5000 },
        }),
      }),
    );

    expect(sanitized).toEqual({
      version: 1,
      mode: 'challenge',
      challengeModuleId: 'flexbox',
      challengeId: 'flexbox-card-row',
      sandboxModuleId: 'flexbox',
      solvedChallengeIds: ['flexbox-card-row'],
      challengeCssDrafts: { 'flexbox-card-row': '.a {}' },
      sandboxCssDrafts: { grid: '.g {}' },
      sandboxHtmlDrafts: { grid: '<div/>' },
      showOverlay: false,
      stageSize: { width: 280, height: 900 },
    });
  });

  it('does not throw when storage getItem or setItem throws SecurityError or QuotaExceededError', () => {
    const throwingStorage: StorageLike = {
      getItem: () => {
        throw new Error('SecurityError');
      },
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
    };

    expect(loadWorkspaceState(throwingStorage)).toEqual(DEFAULT_WORKSPACE_STATE);
    expect(() => saveWorkspaceState(DEFAULT_WORKSPACE_STATE, throwingStorage)).not.toThrow();
  });
});
