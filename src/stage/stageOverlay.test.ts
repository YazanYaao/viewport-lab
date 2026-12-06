import { describe, expect, it } from 'vitest';
import {
  clearStageOverlays,
  collectOverlayEntries,
  renderStageOverlays,
} from './stageOverlay';

const DEFAULT_COMPUTED_STYLE: Partial<CSSStyleDeclaration> = {
  display: 'block',
  containerType: 'normal',
  containerName: 'none',
  columnGap: '0px',
  rowGap: '0px',
  gridTemplateColumns: 'none',
  gridTemplateRows: 'none',
  paddingLeft: '0px',
  paddingTop: '0px',
  borderLeftWidth: '0px',
  borderTopWidth: '0px',
};

function makeMockStageDom(
  rectMap: Record<string, { width: number; height: number; left: number; top: number }>,
  styles: Record<string, Partial<CSSStyleDeclaration>>,
) {
  const doc = document.implementation.createHTMLDocument('stage');
  doc.body.innerHTML = `
    <div class="card-container">
      <div class="flex-row">
        <div class="item-a">A</div>
        <div class="item-b">B</div>
      </div>
      <div class="grid-box">
        <div class="cell">1</div>
        <div class="cell">2</div>
      </div>
    </div>
  `;

  for (const [selector, rect] of Object.entries(rectMap)) {
    const el = doc.querySelector(selector);
    if (el) {
      Object.defineProperty(el, 'getBoundingClientRect', {
        configurable: true,
        value: () => new DOMRect(rect.left, rect.top, rect.width, rect.height),
      });
    }
  }

  const win = {
    getComputedStyle: (el: Element) => {
      for (const [selector, style] of Object.entries(styles)) {
        if (el.matches(selector)) {
          return { ...DEFAULT_COMPUTED_STYLE, ...style } as CSSStyleDeclaration;
        }
      }
      return { ...DEFAULT_COMPUTED_STYLE } as CSSStyleDeclaration;
    },
  } as unknown as Window;

  return { doc, win };
}

describe('Stage layout & container Overlays', () => {
  it('identifies Flex items/gaps, Grid column & row tracks/gaps, and @container badges with padding alignment', () => {
    let containerWidth = 480;
    const { doc, win } = makeMockStageDom(
      {
        '.card-container': { left: 10, top: 10, width: containerWidth, height: 300 },
        '.flex-row': { left: 20, top: 20, width: 440, height: 100 },
        '.item-a': { left: 20, top: 20, width: 200, height: 100 },
        '.item-b': { left: 236, top: 20, width: 200, height: 100 },
        '.grid-box': { left: 20, top: 140, width: 440, height: 160 },
      },
      {
        '.card-container': { containerType: 'inline-size', containerName: 'card' },
        '.flex-row': { display: 'flex', columnGap: '16px', rowGap: '16px' },
        '.grid-box': {
          display: 'inline-grid',
          paddingLeft: '12px',
          paddingTop: '8px',
          gridTemplateColumns: '200px 0px 200px',
          gridTemplateRows: '64px 64px',
          columnGap: '16px',
          rowGap: '12px',
        },
      },
    );

    const entries = collectOverlayEntries(doc, win);
    expect(entries.map((e) => e.kind)).toEqual(['container', 'flex', 'grid']);
    expect(entries[0].badge).toBe('@container card · 480px');
    expect(entries[1].badge).toContain('flex');
    expect(entries[1].childRects).toHaveLength(2);
    expect(entries[2].badge).toContain('grid');
    expect(entries[2].tracks?.columns).toEqual([200, 0, 200]);
    expect(entries[2].tracks?.rows).toEqual([64, 64]);

    renderStageOverlays(doc, win);
    const root = doc.getElementById('viewport-lab-overlay-root');
    expect(root).not.toBeNull();
    expect(root?.style.pointerEvents).toBe('none');
    expect(root?.textContent).toContain('@container card · 480px');

    // Renders Flex item outlines, Grid column + row tracks (offset by padding), and gap regions.
    expect(root?.querySelectorAll('.vl-overlay-item')).toHaveLength(2);
    expect(root?.querySelectorAll('.vl-overlay-track')).toHaveLength(4);
    expect(root?.querySelectorAll('.vl-overlay-gap').length).toBeGreaterThanOrEqual(4);
    const firstTrack = root?.querySelector('.vl-overlay-track') as HTMLElement | null;
    expect(firstTrack?.style.left).toBe('12px');
    expect(firstTrack?.style.top).toBe('8px');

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
