import { cssLanguage } from '@codemirror/lang-css';
import type { SyntaxNode } from '@lezer/common';
import { describe, expect, it } from 'vitest';
import { runChallengeChecks } from '../checks/checkRunner';
import { CHALLENGES, SANDBOX_SCAFFOLDS } from './curriculum';
import type { ModuleId } from './types';

const CORE_LAYOUT_MODULES: ModuleId[] = ['flexbox', 'grid', 'media-queries'];

function applyRuleSetNode(
  ruleNode: SyntaxNode,
  css: string,
  bySelector: Map<string, Record<string, string>>,
) {
  const blockNode = ruleNode.getChild('Block');
  if (!blockNode) return;
  const rawSelector = css.slice(ruleNode.from, blockNode.from).trim();

  for (const selector of rawSelector.split(',').map((s) => s.trim())) {
    const existing = bySelector.get(selector) ?? {};
    for (let decl = blockNode.firstChild; decl; decl = decl.nextSibling) {
      if (decl.name !== 'Declaration') continue;
      const propNode = decl.getChild('PropertyName');
      const colonNode = decl.getChild(':');
      if (!propNode || !colonNode) continue;
      const propName = css.slice(propNode.from, propNode.to).trim().toLowerCase();
      const propValue = css.slice(colonNode.to, decl.to).replace(/;$/, '').trim();
      existing[propName] = propValue;
    }
    bySelector.set(selector, existing);
  }
}

function evaluateCssAtWidth(css: string, width: number): Map<string, Record<string, string>> {
  const tree = cssLanguage.parser.parse(css);
  const bySelector = new Map<string, Record<string, string>>();

  for (let node = tree.topNode.firstChild; node; node = node.nextSibling) {
    if (node.name === 'RuleSet') {
      applyRuleSetNode(node, css, bySelector);
    } else if (node.name === 'MediaStatement') {
      const blockNode = node.getChild('Block');
      if (!blockNode) continue;
      const prelude = css.slice(node.from, blockNode.from);
      const minMatch = prelude.match(/min-width:\s*(\d+)px/i);
      const minW = minMatch ? Number(minMatch[1]) : 0;
      if (width >= minW) {
        for (let inner = blockNode.firstChild; inner; inner = inner.nextSibling) {
          if (inner.name === 'RuleSet') {
            applyRuleSetNode(inner, css, bySelector);
          }
        }
      }
    }
  }

  return bySelector;
}

function createCssAwareMeasurer() {
  return async (html: string, css: string, breakpointWidth: number) => {
    const doc = document.implementation.createHTMLDocument('curriculum-check');
    doc.body.innerHTML = html;
    const bySelector = evaluateCssAtWidth(css, breakpointWidth);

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

    const allEls = Array.from(doc.body.querySelectorAll('*'));
    for (const el of allEls) {
      const parentStyle = styleFor(el);
      const children = Array.from(el.children);
      if (children.length === 0) continue;

      const display = parentStyle.display ?? 'block';
      const gapPx = parseFloat(parentStyle.gap ?? parentStyle['column-gap'] ?? '0') || 0;
      const availableW = Math.max(200, breakpointWidth - 40);

      if (display === 'flex' || display === 'inline-flex') {
        const dir = parentStyle['flex-direction'] ?? 'row';
        const wrap = (parentStyle['flex-wrap'] ?? 'nowrap') === 'wrap';
        let x = 20;
        let y = 100;

        children.forEach((child, idx) => {
          const childStyle = styleFor(child);
          const flexTokens = (childStyle.flex ?? '').trim().split(/\s+/);
          const basisStr = childStyle['flex-basis'] ?? flexTokens[2] ?? '160px';
          const basisPx = parseFloat(basisStr) || 160;
          const itemW =
            dir === 'column'
              ? availableW
              : wrap
                ? Math.min(
                    availableW,
                    Math.max(basisPx, Math.floor((availableW - gapPx * 2) / children.length)),
                  )
                : Math.max(basisPx, 220);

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
        const gridCols = parentStyle['grid-template-columns'] ?? '1fr';
        let cols = 1;
        const repeatNum = gridCols.match(/repeat\(\s*(\d+)/);
        const minmaxMatch = gridCols.match(/minmax\(\s*(\d+)px/);
        if (repeatNum) {
          cols = Number(repeatNum[1]);
        } else if (minmaxMatch) {
          const minCol = Number(minmaxMatch[1]);
          cols = Math.max(1, Math.floor((availableW + gapPx) / (minCol + gapPx)));
        } else {
          cols = gridCols.trim().split(/\s+/).length;
        }

        const colW = Math.floor((availableW - gapPx * (cols - 1)) / cols);
        let colCursor = 0;
        let rowCursor = 0;

        children.forEach((child) => {
          const childStyle = styleFor(child);
          const gridCol = childStyle['grid-column'] ?? '';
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

          const width = colW * span + gapPx * (span - 1);
          const x = 20 + colCursor * (colW + gapPx);
          const y = 100 + rowCursor * (120 + gapPx);
          Object.defineProperty(child, 'getBoundingClientRect', {
            configurable: true,
            value: () => new DOMRect(x, y, width, 100),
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
        const computed = styleFor(el);
        const flexTokens = (computed.flex ?? '').trim().split(/\s+/);
        const flexBasis =
          computed['flex-basis'] ??
          (flexTokens[2] && flexTokens[2].endsWith('px') ? flexTokens[2] : 'auto');
        const gap = computed.gap ?? '0px';
        return {
          display: computed.display ?? 'block',
          flexDirection: computed['flex-direction'] ?? 'row',
          flexWrap: computed['flex-wrap'] ?? 'nowrap',
          justifyContent: computed['justify-content'] ?? 'normal',
          gap,
          columnGap: computed['column-gap'] ?? gap,
          rowGap: computed['row-gap'] ?? gap,
          flexBasis,
          minWidth: computed['min-width'] ?? '0px',
          gridTemplateColumns: computed['grid-template-columns'] ?? 'none',
          gridColumn: computed['grid-column'] ?? 'auto',
        } as CSSStyleDeclaration;
      },
    } as unknown as Window;

    return { doc, win, breakpointWidth };
  };
}

describe('Core layout curriculum: Flexbox, CSS Grid & Media Queries', () => {
  it('provides 3 progressive Challenges and 1 Sandbox Scaffold for each of the 3 Modules', () => {
    for (const modId of CORE_LAYOUT_MODULES) {
      const challenges = CHALLENGES.filter((c) => c.moduleId === modId);
      expect(challenges).toHaveLength(3);
      expect(challenges.map((c) => c.difficulty)).toEqual(['Starter', 'Core', 'Pattern']);
      expect(SANDBOX_SCAFFOLDS.some((s) => s.moduleId === modId)).toBe(true);
    }
  });

  it('fails starterCss and passes targetCss across all 9 Challenges in runChallengeChecks', async () => {
    const measureAtBreakpoint = createCssAwareMeasurer();
    const targetChallenges = CHALLENGES.filter((c) => CORE_LAYOUT_MODULES.includes(c.moduleId));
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
