import { cssLanguage } from '@codemirror/lang-css';
import type { SyntaxNode } from '@lezer/common';
import { describe, expect, it } from 'vitest';
import { runChallengeChecks } from '../checks/checkRunner';
import { CHALLENGES, SANDBOX_SCAFFOLDS } from './curriculum';
import type { ModuleId } from './types';

const TICKET_07_MODULES: ModuleId[] = ['flexbox', 'grid', 'media-queries'];

interface EvaluatedRules {
  bySelector: Map<string, Record<string, string>>;
}

function collectDeclsInto(
  blockNode: SyntaxNode,
  css: string,
  selector: string,
  target: Map<string, Record<string, string>>,
) {
  const existing = target.get(selector) ?? {};
  for (let d = blockNode.firstChild; d; d = d.nextSibling) {
    if (d.name !== 'Declaration') continue;
    const prop = d.getChild('PropertyName');
    const colon = d.getChild(':');
    if (!prop || !colon) continue;
    const name = css.slice(prop.from, prop.to).trim().toLowerCase();
    const val = css
      .slice(colon.to, d.to)
      .replace(/;$/, '')
      .trim();
    existing[name] = val;
  }
  target.set(selector, existing);
}

function evaluateCssAtWidth(css: string, width: number): EvaluatedRules {
  const tree = cssLanguage.parser.parse(css);
  const bySelector = new Map<string, Record<string, string>>();

  for (let node = tree.topNode.firstChild; node; node = node.nextSibling) {
    if (node.name === 'RuleSet') {
      const block = node.getChild('Block');
      if (!block) continue;
      const rawSel = css.slice(node.from, block.from).trim();
      for (const sel of rawSel.split(',').map((s) => s.trim())) {
        collectDeclsInto(block, css, sel, bySelector);
      }
    } else if (node.name === 'MediaStatement') {
      const block = node.getChild('Block');
      if (!block) continue;
      const prelude = css.slice(node.from, block.from);
      const minMatch = prelude.match(/min-width:\s*(\d+)px/i);
      const minW = minMatch ? Number(minMatch[1]) : 0;
      if (width >= minW) {
        for (let inner = block.firstChild; inner; inner = inner.nextSibling) {
          if (inner.name !== 'RuleSet') continue;
          const innerBlock = inner.getChild('Block');
          if (!innerBlock) continue;
          const rawSel = css.slice(inner.from, innerBlock.from).trim();
          for (const sel of rawSel.split(',').map((s) => s.trim())) {
            collectDeclsInto(innerBlock, css, sel, bySelector);
          }
        }
      }
    }
  }

  return { bySelector };
}

function createCssAwareMeasurer() {
  return async (html: string, css: string, breakpointWidth: number) => {
    const doc = document.implementation.createHTMLDocument('curriculum-check');
    doc.body.innerHTML = html;
    const { bySelector } = evaluateCssAtWidth(css, breakpointWidth);

    const styleFor = (el: Element): Record<string, string> => {
      const merged: Record<string, string> = {};
      for (const [sel, props] of bySelector.entries()) {
        try {
          if (el.matches(sel)) Object.assign(merged, props);
        } catch {
          // ignore complex selectors in matcher
        }
      }
      return merged;
    };

    // Derive deterministic DOMRects from computed Flexbox / Grid rules
    const allEls = Array.from(doc.body.querySelectorAll('*'));
    for (const el of allEls) {
      const st = styleFor(el);
      const children = Array.from(el.children);
      if (children.length === 0) continue;

      const display = st.display ?? 'block';
      const gapPx = parseFloat(st.gap ?? st['column-gap'] ?? '0') || 0;
      const availableW = Math.max(200, breakpointWidth - 40);

      if (display === 'flex' || display === 'inline-flex') {
        const dir = st['flex-direction'] ?? 'row';
        const wrap = (st['flex-wrap'] ?? 'nowrap') === 'wrap';
        let x = 20;
        let y = 100;

        children.forEach((child, idx) => {
          const cst = styleFor(child);
          const flexTokens = (cst.flex ?? '').trim().split(/\s+/);
          const basisStr = cst['flex-basis'] ?? flexTokens[2] ?? '160px';
          const basisPx = parseFloat(basisStr) || 160;
          const itemW = dir === 'column' ? availableW : wrap ? Math.min(availableW, Math.max(basisPx, Math.floor((availableW - gapPx * 2) / children.length))) : Math.max(basisPx, 220);

          if (dir === 'row' && wrap && idx > 0 && x + itemW > availableW + 20) {
            x = 20;
            y += 120 + gapPx;
          } else if (dir === 'column' && idx > 0) {
            y += 120 + gapPx;
          }

          const rect = new DOMRect(x, y, itemW, 100);
          Object.defineProperty(child, 'getBoundingClientRect', {
            configurable: true,
            value: () => rect,
          });

          if (dir === 'row') {
            x += itemW + gapPx;
          }
        });
      } else if (display === 'grid' || display === 'inline-grid') {
        const gtc = st['grid-template-columns'] ?? '1fr';
        let cols = 1;
        const repeatNum = gtc.match(/repeat\(\s*(\d+)/);
        const minmaxMatch = gtc.match(/minmax\(\s*(\d+)px/);
        if (repeatNum) {
          cols = Number(repeatNum[1]);
        } else if (minmaxMatch) {
          const minCol = Number(minmaxMatch[1]);
          cols = Math.max(1, Math.floor((availableW + gapPx) / (minCol + gapPx)));
        } else {
          cols = gtc.trim().split(/\s+/).length;
        }

        const colW = Math.floor((availableW - gapPx * (cols - 1)) / cols);
        let colCursor = 0;
        let rowCursor = 0;

        children.forEach((child) => {
          const cst = styleFor(child);
          const gridCol = cst['grid-column'] ?? '';
          let span = 1;
          if (gridCol.includes('1 / -1')) {
            span = cols;
          } else {
            const spanMatch = gridCol.match(/span\s+(\d+)/);
            if (spanMatch) span = Math.min(cols, Number(spanMatch[1]));
          }

          if (colCursor + span > cols) {
            colCursor = 0;
            rowCursor += 1;
          }

          const w = colW * span + gapPx * (span - 1);
          const x = 20 + colCursor * (colW + gapPx);
          const y = 100 + rowCursor * (120 + gapPx);
          Object.defineProperty(child, 'getBoundingClientRect', {
            configurable: true,
            value: () => new DOMRect(x, y, w, 100),
          });

          colCursor += span;
          if (colCursor >= cols) {
            colCursor = 0;
            rowCursor += 1;
          }
        });
      }
    }

    const win = {
      innerWidth: breakpointWidth,
      getComputedStyle: (el: Element) => {
        const st = styleFor(el);
        const flexTokens = (st.flex ?? '').trim().split(/\s+/);
        const flexBasis = st['flex-basis'] ?? (flexTokens[2] && flexTokens[2].endsWith('px') ? flexTokens[2] : 'auto');
        const gap = st.gap ?? '0px';
        return {
          display: st.display ?? 'block',
          flexDirection: st['flex-direction'] ?? 'row',
          flexWrap: st['flex-wrap'] ?? 'nowrap',
          justifyContent: st['justify-content'] ?? 'normal',
          gap,
          columnGap: st['column-gap'] ?? gap,
          rowGap: st['row-gap'] ?? gap,
          flexBasis,
          minWidth: st['min-width'] ?? '0px',
          gridTemplateColumns: st['grid-template-columns'] ?? 'none',
          gridColumn: st['grid-column'] ?? 'auto',
        } as CSSStyleDeclaration;
      },
    } as unknown as Window;

    return { doc, win, breakpointWidth };
  };
}

describe('Ticket 07 curriculum: Flexbox, CSS Grid & Media Queries', () => {
  it('provides 3 progressive Challenges and 1 Sandbox Scaffold for each of the 3 Modules', () => {
    for (const modId of TICKET_07_MODULES) {
      const challenges = CHALLENGES.filter((c) => c.moduleId === modId);
      expect(challenges).toHaveLength(3);
      expect(challenges.map((c) => c.difficulty)).toEqual(['Starter', 'Core', 'Pattern']);
      expect(SANDBOX_SCAFFOLDS.some((s) => s.moduleId === modId)).toBe(true);
    }
  });

  it('fails starterCss and passes targetCss across all 9 Challenges in runChallengeChecks', async () => {
    const measureAtBreakpoint = createCssAwareMeasurer();
    const targetChallenges = CHALLENGES.filter((c) => TICKET_07_MODULES.includes(c.moduleId));
    expect(targetChallenges).toHaveLength(9);

    for (const challenge of targetChallenges) {
      expect(challenge.checks.length).toBeGreaterThanOrEqual(2);

      const failResults = await runChallengeChecks(
        challenge.htmlScaffold,
        challenge.starterCss,
        challenge.checks,
        { measureAtBreakpoint },
      );
      expect(
        failResults.some((r) => !r.passed),
        `${challenge.id} starterCss unexpectedly passed all Checks`,
      ).toBe(true);
      expect(
        failResults.filter((r) => !r.passed).every((r) => Boolean(r.reason)),
        `${challenge.id} missing failure diagnostic reason`,
      ).toBe(true);

      const passResults = await runChallengeChecks(
        challenge.htmlScaffold,
        challenge.targetCss,
        challenge.checks,
        { measureAtBreakpoint },
      );
      expect(
        passResults,
        `${challenge.id} targetCss failed Checks: ${JSON.stringify(passResults)}`,
      ).toSatisfy((res: typeof passResults) => res.every((r) => r.passed));
    }
  });
});
