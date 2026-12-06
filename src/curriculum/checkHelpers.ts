import type { CheckDefinition, CheckMeasurementContext } from './types';

export function expectFlexDirection(
  selector: string,
  expected: 'row' | 'column',
  label: string,
  breakpoint: number,
  id: string,
): CheckDefinition {
  return {
    id,
    label,
    breakpoint,
    evaluate: ({ doc, win }: CheckMeasurementContext) => {
      const el = doc.querySelector(selector);
      if (!el) return { passed: false, reason: `Missing ${selector} element.` };
      const actual = win.getComputedStyle(el).flexDirection;
      return actual === expected
        ? { passed: true }
        : {
            passed: false,
            reason: `Expected ${selector} flex-direction "${expected}" at ${breakpoint}px (got "${actual}").`,
          };
    },
  };
}

export function expectMinGap(
  selector: string,
  minPx: number,
  label: string,
  breakpoint: number,
  id: string,
): CheckDefinition {
  return {
    id,
    label,
    breakpoint,
    evaluate: ({ doc, win }: CheckMeasurementContext) => {
      const el = doc.querySelector(selector);
      if (!el) return { passed: false, reason: `Missing ${selector} element.` };
      const style = win.getComputedStyle(el);
      const gapPx = parseFloat(style.columnGap || style.gap || '0');
      if (Number.isNaN(gapPx) || gapPx < minPx) {
        return {
          passed: false,
          reason: `Expected ${selector} gap >= ${minPx}px (got ${Number.isNaN(gapPx) ? 0 : gapPx}px).`,
        };
      }
      return { passed: true };
    },
  };
}

export function expectStackedVertically(
  itemSelector: string,
  label: string,
  breakpoint: number,
  id: string,
): CheckDefinition {
  return {
    id,
    label,
    breakpoint,
    evaluate: ({ doc }: CheckMeasurementContext) => {
      const items = Array.from(doc.querySelectorAll(itemSelector));
      if (items.length < 2) {
        return { passed: false, reason: `Expected at least 2 ${itemSelector} elements.` };
      }
      const rects = items.map((el) => el.getBoundingClientRect());
      for (let i = 1; i < rects.length; i++) {
        if (rects[i].top <= rects[i - 1].top) {
          return {
            passed: false,
            reason: `Expected all ${itemSelector} items to stack vertically at ${breakpoint}px.`,
          };
        }
      }
      return { passed: true };
    },
  };
}
