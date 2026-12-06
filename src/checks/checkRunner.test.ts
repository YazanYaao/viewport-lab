import { describe, expect, it } from 'vitest';
import { CHALLENGES } from '../curriculum/curriculum';
import { DEFAULT_CONTROLS, parseVisualControls } from '../editor/cssSync';
import { runChallengeChecks } from './checkRunner';

describe('off-screen Challenge Check runner', () => {
  it('evaluates DOM checks in a temporary off-screen iframe and removes it immediately afterward', async () => {
    const challenge = CHALLENGES[0];
    const seenBreakpoints: number[] = [];

    const results = await runChallengeChecks(challenge.htmlScaffold, challenge.starterCss, [
      {
        id: 'dom-probe',
        label: 'Finds .card-row inside off-screen Stage document',
        breakpoint: 375,
        evaluate: ({ doc, breakpointWidth }) => {
          seenBreakpoints.push(breakpointWidth);
          const row = doc.querySelector('.card-row');
          return { passed: row !== null, reason: row ? undefined : 'Missing .card-row' };
        },
      },
      {
        id: 'throwing-probe',
        label: 'Handles check evaluation errors safely',
        breakpoint: 1280,
        evaluate: () => {
          throw new Error('Unexpected measurement failure');
        },
      },
    ]);

    expect(seenBreakpoints).toEqual([375]);
    expect(results[0]).toMatchObject({ checkId: 'dom-probe', passed: true, breakpoint: 375 });
    expect(results[1]).toMatchObject({
      checkId: 'throwing-probe',
      passed: false,
      breakpoint: 1280,
    });
    expect(results[1].reason).toContain('Unexpected measurement failure');
    expect(document.querySelectorAll('iframe')).toHaveLength(0);
  });

  it('evaluates Flexbox Card Row Checks from parsed CSS so targetCss passes and starterCss fails including flex-basis', async () => {
    const flexboxCardRow = CHALLENGES.find((c) => c.id === 'flexbox-card-row')!;

    const measureFromCss = async (html: string, css: string, breakpointWidth: number) => {
      const doc = document.implementation.createHTMLDocument('probe');
      doc.body.innerHTML = html;
      const { controls } = parseVisualControls(css, DEFAULT_CONTROLS);
      const cards = Array.from(doc.querySelectorAll('.card'));

      cards.forEach((card, index) => {
        Object.defineProperty(card, 'getBoundingClientRect', {
          value: () => {
            if (breakpointWidth === 375) {
              const cardWidth = controls.wrap ? 335 : 460;
              return new DOMRect(20, 100 + index * 120, cardWidth, 100);
            }
            // Even when cards stretch to 400px wide at 1280px, flex-basis check must catch < 200px.
            return new DOMRect(20 + index * 410, 120, 400, 140);
          },
        });
      });

      const win = {
        innerWidth: breakpointWidth,
        getComputedStyle: (el: Element) => {
          if (el.classList.contains('card-row')) {
            return {
              display: 'flex',
              flexWrap: controls.wrap ? 'wrap' : 'nowrap',
              gap: `${controls.gap}px`,
              columnGap: `${controls.gap}px`,
            } as CSSStyleDeclaration;
          }
          return {
            flexBasis: `${controls.cardMinWidth}px`,
            minWidth: '0px',
          } as CSSStyleDeclaration;
        },
      } as unknown as Window;

      return { doc, win, breakpointWidth };
    };

    const passingResults = await runChallengeChecks(
      flexboxCardRow.htmlScaffold,
      flexboxCardRow.targetCss,
      flexboxCardRow.checks,
      { measureAtBreakpoint: measureFromCss },
    );
    expect(passingResults.every((r) => r.passed)).toBe(true);

    const failingResults = await runChallengeChecks(
      flexboxCardRow.htmlScaffold,
      flexboxCardRow.starterCss,
      flexboxCardRow.checks,
      { measureAtBreakpoint: measureFromCss },
    );
    expect(failingResults.every((r) => !r.passed)).toBe(true);
    expect(failingResults[2].reason).toContain('200px');
  });
});
