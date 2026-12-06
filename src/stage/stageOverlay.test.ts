import { describe, expect, it } from 'vitest';
import {
  clearStageOverlays,
  collectOverlayEntries,
  renderStageOverlays,
} from './stageOverlay';

function makeMockStageDom(widthMap: Record<string, { width: number; height: number; left: number; top: number }>, styles: Record<string, Partial<CSSStyleDeclaration>>) {
  const doc = document.implementation.createHTMLDocument('stage');
  doc.body.innerHTML = `
    <div class="card-container">
      <div class="flex-row">
        <div class="item">A</div>
        <div class="item">B</div>
      </div>
      <div class="grid-box">
        <div class="cell">1</div>
        <div class="cell">2</div>
      </div>
    </div>
  `;

  for (const [selector, rect] of Object.entries(widthMap)) {
    const el = doc.querySelector(selector);
    if (el) {
      Object.defineProperty(el, 'getBoundingClientRect', {
        configurable: true,
        value: () => new DOMRect(rect.left, rect.top, rect.width, rect.height),
      });
    }
  }

  const win = {
    scrollX: 0,
    scrollY: 0,
    getComputedStyle: (el: Element) => {
      for (const [selector, style] of Object.entries(styles)) {
        if (el.matches(selector)) {
          return {
            display: 'block',
            containerType: 'normal',
            containerName: 'none',
            columnGap: '0px',
            rowGap: '0px',
            gridTemplateColumns: 'none',
            gridTemplateRows: 'none',
            ...style,
          } as CSSStyleDeclaration;
        }
      }
      return {
        display: 'block',
        containerType: 'normal',
        containerName: 'none',
        columnGap: '0px',
        rowGap: '0px',
        gridTemplateColumns: 'none',
        gridTemplateRows: 'none',
      } as CSSStyleDeclaration;
    },
  } as unknown as Window;

  return { doc, win };
}

describe('Stage layout & container Overlay inspector', () => {
  it('identifies Flex, Grid tracks/gaps, and @container boundaries with live inline-size badges', () => {
    let containerWidth = 480;
    const { doc, win } = makeMockStageDom(
      {
        '.card-container': { left: 10, top: 10, width: containerWidth, height: 300 },
        '.flex-row': { left: 20, top: 20, width: 440, height: 100 },
        '.grid-box': { left: 20, top: 140, width: 440, height: 140 },
      },
      {
        '.card-container': { containerType: 'inline-size', containerName: 'card' },
        '.flex-row': { display: 'flex', columnGap: '16px', rowGap: '16px' },
        '.grid-box': {
          display: 'inline-grid',
          gridTemplateColumns: '212px 212px',
          gridTemplateRows: '140px',
          columnGap: '16px',
          rowGap: '12px',
        },
      },
    );

    const entries = collectOverlayEntries(doc, win);
    expect(entries.map((e) => e.kind)).toEqual(['container', 'flex', 'grid']);
    expect(entries[0].badge).toBe('@container card · 480px');
    expect(entries[1].badge).toContain('flex');
    expect(entries[1].badge).toContain('16px');
    expect(entries[2].badge).toContain('grid');
    expect(entries[2].tracks?.columns).toEqual([212, 212]);

    renderStageOverlays(doc, win);
    const root = doc.getElementById('viewport-lab-overlay-root');
    expect(root).not.toBeNull();
    expect(root?.style.pointerEvents).toBe('none');
    expect(root?.textContent).toContain('@container card · 480px');

    // Simulate Stage resize updating container width
    containerWidth = 320;
    Object.defineProperty(doc.querySelector('.card-container')!, 'getBoundingClientRect', {
      configurable: true,
      value: () => new DOMRect(10, 10, containerWidth, 300),
    });
    renderStageOverlays(doc, win);
    expect(doc.getElementById('viewport-lab-overlay-root')?.textContent).toContain(
      '@container card · 320px',
    );

    clearStageOverlays(doc);
    expect(doc.getElementById('viewport-lab-overlay-root')).toBeNull();
  });
});
