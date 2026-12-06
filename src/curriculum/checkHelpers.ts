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
      const r0 = items[0].getBoundingClientRect();
      const r1 = items[1].getBoundingClientRect();
      return r1.top > r0.top
        ? { passed: true }
        : {
            passed: false,
            reason: `Expected ${itemSelector} items to stack vertically at ${breakpoint}px.`,
          };
    },
  };
}
