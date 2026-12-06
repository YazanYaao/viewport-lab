import { cssLanguage } from '@codemirror/lang-css';
import type { SyntaxNode } from '@lezer/common';
import { describe, expect, it } from 'vitest';
import { runChallengeChecks } from '../checks/checkRunner';
import { collectOverlayEntries } from '../stage/stageOverlay';
import { CHALLENGES, MODULES, SANDBOX_SCAFFOLDS } from './curriculum';
import type { ModuleId } from './types';

const ALL_MODULE_IDS: ModuleId[] = [
  'flexbox',
  'grid',
  'media-queries',
  'container-queries',
  'fluid-units',
];

interface ViewportSize {
  width: number;
  height: number;
}

const DEFAULT_VIEWPORT_HEIGHT = 640;

interface ContainerRuleBlock {
  minWidth: number;
  containerName?: string;
  bySelector: Map<string, Record<string, string>>;
}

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

function extractBlockRuleSets(
  blockNode: SyntaxNode,
  css: string,
  target: Map<string, Record<string, string>>,
) {
  for (let inner = blockNode.firstChild; inner; inner = inner.nextSibling) {
    if (inner.name === 'RuleSet') {
      applyRuleSetNode(inner, css, target);
    }
  }
}

function parseMinWidth(prelude: string): number {
  const match = prelude.match(/min-width:\s*(\d+)px/i);
  return match ? Number(match[1]) : 0;
}

function parseCssRulesForWidth(
  css: string,
  width: number,
): {
  bySelector: Map<string, Record<string, string>>;
  containerRules: ContainerRuleBlock[];
} {
  const tree = cssLanguage.parser.parse(css);
  const bySelector = new Map<string, Record<string, string>>();
  const containerRules: ContainerRuleBlock[] = [];

  for (let node = tree.topNode.firstChild; node; node = node.nextSibling) {
    if (node.name === 'RuleSet') {
      applyRuleSetNode(node, css, bySelector);
    } else if (node.name === 'MediaStatement') {
      const blockNode = node.getChild('Block');
      if (!blockNode) continue;
      if (width >= parseMinWidth(css.slice(node.from, blockNode.from))) {
        extractBlockRuleSets(blockNode, css, bySelector);
      }
    } else if (node.name === 'AtRule') {
      const blockNode = node.getChild('Block');
      if (!blockNode) continue;
      const prelude = css.slice(node.from, blockNode.from).trim();
      if (!prelude.toLowerCase().startsWith('@container')) continue;
      const nameMatch = prelude.match(/^@container\s+([a-z0-9_-]+)\s*\(/i);
      const containerMap = new Map<string, Record<string, string>>();
      extractBlockRuleSets(blockNode, css, containerMap);
      containerRules.push({
        minWidth: parseMinWidth(prelude),
        containerName: nameMatch?.[1],
        bySelector: containerMap,
      });
    }
  }

  return { bySelector, containerRules };
}

function applyMatchingRules(
  el: Element,
  bySelector: Map<string, Record<string, string>>,
  target: Record<string, string>,
) {
  for (const [sel, props] of bySelector.entries()) {
    try {
      if (el.matches(sel)) Object.assign(target, props);
    } catch {
      // ignore complex selectors
    }
  }
}

function resolveCssLength(
  raw: string | undefined,
  viewport: ViewportSize,
  percentBase = viewport.width,
): number {
  if (!raw) return 0;
  const trimmed = raw.trim();

  const clampMatch = trimmed.match(/^clamp\(\s*([^,]+),\s*([^,]+),\s*([^)]+)\)$/i);
  if (clampMatch) {
    const min = resolveCssLength(clampMatch[1], viewport, percentBase);
    const val = resolveCssLength(clampMatch[2], viewport, percentBase);
    const max = resolveCssLength(clampMatch[3], viewport, percentBase);
    return Math.max(min, Math.min(max, val));
  }

  const minMatch = trimmed.match(/^min\(\s*([^,]+),\s*([^)]+)\)$/i);
  if (minMatch) {
    return Math.min(
      resolveCssLength(minMatch[1], viewport, percentBase),
      resolveCssLength(minMatch[2], viewport, percentBase),
    );
  }

  const maxMatch = trimmed.match(/^max\(\s*([^,]+),\s*([^)]+)\)$/i);
  if (maxMatch) {
    return Math.max(
      resolveCssLength(maxMatch[1], viewport, percentBase),
      resolveCssLength(maxMatch[2], viewport, percentBase),
    );
  }

  const numMatch = trimmed.match(/^(-?\d+(?:\.\d+)?)(px|rem|vw|dvh|vh|%)?$/i);
  if (!numMatch) return 0;
  const num = Number(numMatch[1]);
  const unit = (numMatch[2] ?? 'px').toLowerCase();
  if (unit === 'rem') return num * 16;
  if (unit === 'vw') return (num / 100) * viewport.width;
  if (unit === 'dvh' || unit === 'vh') return (num / 100) * viewport.height;
  if (unit === '%') return (num / 100) * percentBase;
  return num;
}

function getFlexBasisPx(style: Record<string, string>, fallbackPx: string): number {
  const flexTokens = (style.flex ?? '').trim().split(/\s+/);
  const basisStr = style['flex-basis'] ?? flexTokens[2] ?? fallbackPx;
  return parseFloat(basisStr) || 0;
}

function createCssAwareMeasurer() {
  return async (html: string, css: string, breakpointWidth: number) => {
    const viewport: ViewportSize = { width: breakpointWidth, height: DEFAULT_VIEWPORT_HEIGHT };
    const doc = document.implementation.createHTMLDocument('curriculum-check');
    doc.body.innerHTML = html;
    const { bySelector, containerRules } = parseCssRulesForWidth(css, breakpointWidth);

    const baseStyleFor = (el: Element): Record<string, string> => {
      const merged: Record<string, string> = {};
      applyMatchingRules(el, bySelector, merged);
      return merged;
    };

    const elementWidthMap = new Map<Element, number>();
    const assignedRects = new WeakSet<Element>();
    const allEls = Array.from(doc.body.querySelectorAll('*'));

    for (const el of allEls) {
      const st = baseStyleFor(el);
      const parentW = el.parentElement
        ? (elementWidthMap.get(el.parentElement) ?? viewport.width)
        : viewport.width;
      const marginPx = resolveCssLength(st.margin, viewport) * 2;
      let width = Math.max(120, parentW - marginPx);

      if (st.width) {
        width = resolveCssLength(st.width, viewport, parentW);
      }
      if (st['max-width']) {
        width = Math.min(width, resolveCssLength(st['max-width'], viewport, parentW));
      }
      const flexTokens = (st.flex ?? '').trim().split(/\s+/);
      if (flexTokens[2]?.endsWith('px') && flexTokens[0] === '0') {
        width = Math.min(width, parseFloat(flexTokens[2]));
      }
      elementWidthMap.set(el, width);
    }

    const styleFor = (el: Element): Record<string, string> => {
      const merged = baseStyleFor(el);
      let ancestor: Element | null = el.parentElement;
      while (ancestor) {
        const ancestorStyle = baseStyleFor(ancestor);
        const cType = ancestorStyle['container-type'];
        if (cType === 'inline-size' || cType === 'size') {
          const cName = ancestorStyle['container-name'];
          const containerWidth = elementWidthMap.get(ancestor) ?? viewport.width;
          for (const cRule of containerRules) {
            if (cRule.containerName && cRule.containerName !== cName) continue;
            if (containerWidth >= cRule.minWidth) {
              applyMatchingRules(el, cRule.bySelector, merged);
            }
          }
          break;
        }
        ancestor = ancestor.parentElement;
      }
      return merged;
    };

    for (const el of allEls) {
      const parentStyle = styleFor(el);
      const elWidth = elementWidthMap.get(el) ?? viewport.width;
      const minH = resolveCssLength(parentStyle['min-height'], viewport);
      if (!assignedRects.has(el)) {
        Object.defineProperty(el, 'getBoundingClientRect', {
          configurable: true,
          value: () => new DOMRect(16, 16, elWidth, Math.max(120, minH)),
        });
        assignedRects.add(el);
      }

      const children = Array.from(el.children);
      if (children.length === 0) continue;

      const display = parentStyle.display ?? 'block';
      const gapPx = resolveCssLength(parentStyle.gap ?? parentStyle['column-gap'], viewport) || 0;
      const availableW = Math.max(160, elWidth - 32);

      if (display === 'flex' || display === 'inline-flex') {
        const dir = parentStyle['flex-direction'] ?? 'row';
        const wrap = (parentStyle['flex-wrap'] ?? 'nowrap') === 'wrap';
        let x = 20;
        let y = 100;

        children.forEach((child, idx) => {
          const childStyle = styleFor(child);
          const basisPx = getFlexBasisPx(childStyle, '160px') || 160;
          const maxChildW = childStyle['max-width']
            ? resolveCssLength(childStyle['max-width'], viewport)
            : availableW;
          const itemW = Math.min(
            maxChildW,
            dir === 'column'
              ? availableW
              : wrap
                ? Math.min(
                    availableW,
                    Math.max(basisPx, Math.floor((availableW - gapPx * 2) / children.length)),
                  )
                : Math.max(basisPx, 220),
          );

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
          assignedRects.add(child);
          elementWidthMap.set(child, itemW);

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
          assignedRects.add(child);
          elementWidthMap.set(child, width);

          colCursor += span;
          if (colCursor >= cols) {
            colCursor = 0;
            rowCursor += 1;
          }
        });
      }
    }

    const win = {
      innerWidth: viewport.width,
      innerHeight: viewport.height,
      getComputedStyle: (el: Element) => {
        const computed = styleFor(el);
        const basisPx = getFlexBasisPx(computed, '0px');
        const flexBasis = basisPx > 0 ? `${basisPx}px` : 'auto';
        const gapPx = resolveCssLength(computed.gap, viewport);
        const colGapPx = computed['column-gap']
          ? resolveCssLength(computed['column-gap'], viewport)
          : gapPx;
        const paddingPx = resolveCssLength(computed['padding-left'] ?? computed.padding, viewport);
        const fontSizePx = computed['font-size']
          ? resolveCssLength(computed['font-size'], viewport)
          : 16;

        return {
          display: computed.display ?? 'block',
          flexDirection: computed['flex-direction'] ?? 'row',
          flexWrap: computed['flex-wrap'] ?? 'nowrap',
          justifyContent: computed['justify-content'] ?? 'normal',
          gap: `${gapPx}px`,
          columnGap: `${colGapPx}px`,
          rowGap: `${colGapPx}px`,
          flexBasis,
          minWidth: computed['min-width'] ?? '0px',
          paddingLeft: `${paddingPx}px`,
          paddingTop: `${paddingPx}px`,
          fontSize: `${fontSizePx}px`,
          containerType: computed['container-type'] ?? 'normal',
          containerName: computed['container-name'] ?? 'none',
          gridTemplateColumns: computed['grid-template-columns'] ?? 'none',
          gridColumn: computed['grid-column'] ?? 'auto',
        } as CSSStyleDeclaration;
      },
    } as unknown as Window;

    return { doc, win, breakpointWidth };
  };
}

describe('Complete v1 curriculum across all 5 Modules (15 Challenges)', () => {
  it('provides 3 progressive Challenges and 1 Sandbox Scaffold for every Module', () => {
    expect(MODULES).toHaveLength(5);
    expect(CHALLENGES).toHaveLength(15);

    for (const modId of ALL_MODULE_IDS) {
      const challenges = CHALLENGES.filter((c) => c.moduleId === modId);
      expect(challenges).toHaveLength(3);
      expect(challenges.map((c) => c.difficulty)).toEqual(['Starter', 'Core', 'Pattern']);
      expect(SANDBOX_SCAFFOLDS.some((s) => s.moduleId === modId)).toBe(true);
    }
  });

  it('fails starterCss and passes targetCss across all 15 Challenges in runChallengeChecks', async () => {
    const measureAtBreakpoint = createCssAwareMeasurer();

    for (const challenge of CHALLENGES) {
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

  it('integrates Container Queries Challenges with Stage Overlay @container inline-size badges', async () => {
    const measureAtBreakpoint = createCssAwareMeasurer();
    const containerChallenges = CHALLENGES.filter((c) => c.moduleId === 'container-queries');
    expect(containerChallenges).toHaveLength(3);

    for (const challenge of containerChallenges) {
      const { doc, win } = await measureAtBreakpoint(
        challenge.htmlScaffold,
        challenge.targetCss,
        768,
      );
      const overlays = collectOverlayEntries(doc, win);
      const containerBadges = overlays
        .filter((entry) => entry.kind === 'container')
        .map((entry) => entry.badge);

      expect(containerBadges.length).toBeGreaterThanOrEqual(1);
      expect(containerBadges.every((badge) => /@container.*\d+px/.test(badge))).toBe(true);
    }
  });
});
