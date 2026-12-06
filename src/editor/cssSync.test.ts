import { describe, expect, it } from 'vitest';
import {
  applyControlPatchToCss,
  DEFAULT_CONTROLS,
  findCssSyntaxDiagnostics,
  parseVisualControls,
} from './cssSync';

const SAMPLE_CSS = `/* Header comment preserved */
.card-row {
  display: flex;
  flex-direction: column;
  /* inline comment */
  gap: 8px;
}

.card {
  flex: 1 1 160px;
  color: #e2e8f0;
}

@media (min-width: 640px) {
  .card-row {
    flex-direction: row;
  }
}`;

describe('bidirectional CSS sync engine', () => {
  it('updates matching declarations in-place while preserving comments and unrelated rules', () => {
    const next = applyControlPatchToCss(SAMPLE_CSS, {
      gap: 24,
      cardMinWidth: 220,
      breakpoint: 768,
    });

    expect(next).toContain('/* Header comment preserved */');
    expect(next).toContain('/* inline comment */');
    expect(next).toContain('color: #e2e8f0;');
    expect(next).toContain('gap: 24px;');
    expect(next).toContain('flex: 1 1 220px;');
    expect(next).toContain('@media (min-width: 768px)');
    expect(next).toContain('flex-direction: column;');
  });

  it('inserts missing declarations cleanly into the target rule block', () => {
    const next = applyControlPatchToCss(SAMPLE_CSS, { wrap: true });

    expect(next).toContain('flex-wrap: wrap;');
    expect(next).toContain('display: flex;');
    expect(next).toContain('/* inline comment */');
  });

  it('parses base visual control values from valid CSS without letting @media overwrite base direction', () => {
    const withWrap = applyControlPatchToCss(SAMPLE_CSS, { wrap: true });
    const parsed = parseVisualControls(withWrap, DEFAULT_CONTROLS);

    expect(parsed.hasErrors).toBe(false);
    expect(parsed.controls).toEqual({
      gap: 8,
      cardMinWidth: 160,
      breakpoint: 640,
      flexDirection: 'column',
      wrap: true,
    });
  });

  it('fails soft on malformed CSS, returning diagnostics and preserving fallback control state and raw text', () => {
    const broken = `.card-row {\n  gap: `;
    const fallback = {
      gap: 16,
      cardMinWidth: 220,
      breakpoint: 640,
      flexDirection: 'row' as const,
      wrap: true,
    };

    const diagnostics = findCssSyntaxDiagnostics(broken);
    expect(diagnostics.length).toBeGreaterThan(0);

    const parsed = parseVisualControls(broken, fallback);
    expect(parsed.hasErrors).toBe(true);
    expect(parsed.controls).toEqual(fallback);

    expect(applyControlPatchToCss(broken, { gap: 24 })).toBe(broken);
  });
});
