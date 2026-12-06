import { describe, expect, it } from 'vitest';
import { CHALLENGES } from '../curriculum/curriculum';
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
        label: 'Handles assertion errors safely',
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

  it('evaluates Flexbox Card Row Checks accurately for passing vs. failing layout geometry', async () => {
    const flexboxCardRow = CHALLENGES.find((c) => c.id === 'flexbox-card-row')!;

    const makeStubContext = (
      mode: 'pass' | 'fail',
      breakpointWidth: number,
    ) => {
      const doc = document.implementation.createHTMLDocument('probe');
      doc.body.innerHTML = flexboxCardRow.htmlScaffold;
      const cards = Array.from(doc.querySelectorAll('.card'));
      cards.forEach((card, index) => {
        Object.defineProperty(card, 'getBoundingClientRect', {
          value: () => {
            if (breakpointWidth === 375) {
              return new DOMRect(16, 100 + index * 120, mode === 'pass' ? 340 : 420, 100);
            }
            if (mode === 'pass') {
              return new DOMRect(20 + index * 260, 120, 240, 140);
            }
            return new DOMRect(20, 120 + index * 120, 150, 140);
          },
        });
      });

      const win = {
        innerWidth: breakpointWidth,
        getComputedStyle: (el: Element) => {
          if (el.classList.contains('card-row')) {
            return {
              display: 'flex',
              flexWrap: mode === 'pass' ? 'wrap' : 'nowrap',
              gap: mode === 'pass' ? '16px' : '8px',
              columnGap: mode === 'pass' ? '16px' : '8px',
            } as CSSStyleDeclaration;
          }
          return {
            flexBasis: mode === 'pass' ? '220px' : '160px',
          } as CSSStyleDeclaration;
        },
      } as unknown as Window;

      return { doc, win, breakpointWidth };
    };

    const passingResults = await runChallengeChecks(
      flexboxCardRow.htmlScaffold,
      flexboxCardRow.targetCss,
      flexboxCardRow.checks,
      {
        measureAtBreakpoint: async (_html, _css, width) => makeStubContext('pass', width),
      },
    );
    expect(passingResults.every((r) => r.passed)).toBe(true);

    const failingResults = await runChallengeChecks(
      flexboxCardRow.htmlScaffold,
      flexboxCardRow.starterCss,
      flexboxCardRow.checks,
      {
        measureAtBreakpoint: async (_html, _css, width) => makeStubContext('fail', width),
      },
    );
    expect(failingResults.every((r) => !r.passed)).toBe(true);
    expect(failingResults.every((r) => Boolean(r.reason))).toBe(true);
  });
});
