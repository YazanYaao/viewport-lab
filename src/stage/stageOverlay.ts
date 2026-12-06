export const OVERLAY_ROOT_ID = 'viewport-lab-overlay-root';

export type OverlayKind = 'flex' | 'grid' | 'container';

export interface BoxRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface OverlayEntry {
  kind: OverlayKind;
  rect: BoxRect;
  contentOrigin: { left: number; top: number };
  badge: string;
  gap: { column: number; row: number };
  tracks?: {
    columns: number[];
    rows: number[];
  };
  childRects?: BoxRect[];
}

export const OVERLAY_STYLES = `
#${OVERLAY_ROOT_ID} {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 2147483647;
  overflow: hidden;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
}
.vl-overlay-box {
  position: absolute;
  box-sizing: border-box;
  pointer-events: none;
}
.vl-overlay-box--flex {
  border: 1.5px dashed rgba(56, 189, 248, 0.85);
  background: rgba(56, 189, 248, 0.04);
}
.vl-overlay-box--grid {
  border: 1.5px dashed rgba(168, 85, 247, 0.85);
  background: rgba(168, 85, 247, 0.04);
}
.vl-overlay-box--container {
  border: 1.5px solid rgba(52, 211, 153, 0.9);
  background: rgba(52, 211, 153, 0.04);
}
.vl-overlay-track {
  position: absolute;
  box-sizing: border-box;
  border: 1px dotted rgba(192, 132, 252, 0.6);
  pointer-events: none;
}
.vl-overlay-item {
  position: absolute;
  box-sizing: border-box;
  border: 1px dotted rgba(56, 189, 248, 0.65);
  pointer-events: none;
}
.vl-overlay-gap {
  position: absolute;
  pointer-events: none;
  background: repeating-linear-gradient(
    -45deg,
    rgba(244, 114, 182, 0.18),
    rgba(244, 114, 182, 0.18) 3px,
    transparent 3px,
    transparent 6px
  );
}
.vl-overlay-badge {
  position: absolute;
  top: 0;
  left: 0;
  transform: translateY(-100%);
  padding: 1px 6px;
  font-size: 10px;
  line-height: 1.4;
  font-weight: 600;
  white-space: nowrap;
  border-radius: 4px 4px 0 0;
  color: #020617;
  pointer-events: none;
}
.vl-overlay-badge--flex { background: rgba(56, 189, 248, 0.95); }
.vl-overlay-badge--grid { background: rgba(192, 132, 252, 0.95); }
.vl-overlay-badge--container { background: rgba(52, 211, 153, 0.95); }
`;

function parsePxNumber(raw: string | undefined): number {
  if (!raw || raw === 'normal' || raw === 'none') return 0;
  const parsed = parseFloat(raw);
  return Number.isNaN(parsed) ? 0 : Math.round(parsed);
}

function parseTrackSizes(templateValue: string | undefined): number[] {
  if (!templateValue || templateValue === 'none') return [];
  return templateValue
    .trim()
    .split(/\s+/)
    .map((token) => parseFloat(token))
    .filter((num) => !Number.isNaN(num) && num >= 0);
}

function formatGapLabel(colGap: number, rowGap: number): string {
  return colGap === rowGap ? `${colGap}px` : `${rowGap}px ${colGap}px`;
}

function toBoxRect(rect: DOMRect): BoxRect {
  return {
    left: Math.round(rect.left),
    top: Math.round(rect.top),
    width: Math.round(rect.width),
    height: Math.round(rect.height),
  };
}

function createSubBox(
  className: string,
  left: number,
  top: number,
  width: number,
  height: number,
  doc: Document,
): HTMLDivElement {
  const el = doc.createElement('div');
  el.className = className;
  el.style.left = `${Math.round(left)}px`;
  el.style.top = `${Math.round(top)}px`;
  el.style.width = `${Math.max(0, Math.round(width))}px`;
  el.style.height = `${Math.max(0, Math.round(height))}px`;
  return el;
}

export function collectOverlayEntries(doc: Document, win: Window): OverlayEntry[] {
  if (!doc.body) return [];
  const entries: OverlayEntry[] = [];
  const elements = Array.from(doc.body.querySelectorAll('*'));

  for (const el of elements) {
    if (el.id === OVERLAY_ROOT_ID || el.closest(`#${OVERLAY_ROOT_ID}`)) continue;

    const style = win.getComputedStyle(el);
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) continue;

    const boxRect = toBoxRect(rect);
    const contentOrigin = {
      left: parsePxNumber(style.borderLeftWidth) + parsePxNumber(style.paddingLeft),
      top: parsePxNumber(style.borderTopWidth) + parsePxNumber(style.paddingTop),
    };
    const colGap = parsePxNumber(style.columnGap);
    const rowGap = parsePxNumber(style.rowGap);
    const gap = { column: colGap, row: rowGap };

    if (style.containerType === 'inline-size' || style.containerType === 'size') {
      const namePart =
        style.containerName && style.containerName !== 'none'
          ? ` ${style.containerName}`
          : '';
      entries.push({
        kind: 'container',
        rect: boxRect,
        contentOrigin,
        badge: `@container${namePart} · ${boxRect.width}px`,
        gap,
      });
    }

    if (style.display === 'flex' || style.display === 'inline-flex') {
      const childRects = Array.from(el.children)
        .map((child) => toBoxRect(child.getBoundingClientRect()))
        .filter((r) => r.width > 0 && r.height > 0);
      entries.push({
        kind: 'flex',
        rect: boxRect,
        contentOrigin,
        badge: `${style.display} · gap ${formatGapLabel(colGap, rowGap)}`,
        gap,
        childRects,
      });
    } else if (style.display === 'grid' || style.display === 'inline-grid') {
      const columns = parseTrackSizes(style.gridTemplateColumns);
      const rows = parseTrackSizes(style.gridTemplateRows);
      entries.push({
        kind: 'grid',
        rect: boxRect,
        contentOrigin,
        badge: `${style.display} · gap ${formatGapLabel(colGap, rowGap)}`,
        gap,
        tracks: { columns, rows },
      });
    }
  }

  return entries;
}

export function clearStageOverlays(doc: Document): void {
  doc.getElementById(OVERLAY_ROOT_ID)?.remove();
}

function appendGridGuides(box: HTMLDivElement, entry: OverlayEntry, doc: Document): void {
  if (!entry.tracks) return;
  const { columns, rows } = entry.tracks;
  const originX = entry.contentOrigin.left;
  const originY = entry.contentOrigin.top;
  const totalTrackHeight =
    rows.length > 0
      ? rows.reduce((sum, h) => sum + h, 0) + Math.max(0, rows.length - 1) * entry.gap.row
      : Math.max(0, entry.rect.height - originY);
  const totalTrackWidth =
    columns.length > 0
      ? columns.reduce((sum, w) => sum + w, 0) + Math.max(0, columns.length - 1) * entry.gap.column
      : Math.max(0, entry.rect.width - originX);

  let xOffset = originX;
  columns.forEach((colWidth, index) => {
    if (colWidth > 0) {
      box.appendChild(
        createSubBox('vl-overlay-track', xOffset, originY, colWidth, totalTrackHeight, doc),
      );
    }
    xOffset += colWidth;
    if (index < columns.length - 1 && entry.gap.column > 0) {
      box.appendChild(
        createSubBox('vl-overlay-gap', xOffset, originY, entry.gap.column, totalTrackHeight, doc),
      );
      xOffset += entry.gap.column;
    }
  });

  let yOffset = originY;
  rows.forEach((rowHeight, index) => {
    if (rowHeight > 0) {
      box.appendChild(
        createSubBox('vl-overlay-track', originX, yOffset, totalTrackWidth, rowHeight, doc),
      );
    }
    yOffset += rowHeight;
    if (index < rows.length - 1 && entry.gap.row > 0) {
      box.appendChild(
        createSubBox('vl-overlay-gap', originX, yOffset, totalTrackWidth, entry.gap.row, doc),
      );
      yOffset += entry.gap.row;
    }
  });
}

function appendFlexGuides(box: HTMLDivElement, entry: OverlayEntry, doc: Document): void {
  if (!entry.childRects || entry.childRects.length === 0) return;

  for (const child of entry.childRects) {
    box.appendChild(
      createSubBox(
        'vl-overlay-item',
        child.left - entry.rect.left,
        child.top - entry.rect.top,
        child.width,
        child.height,
        doc,
      ),
    );
  }

  for (let i = 0; i < entry.childRects.length - 1; i++) {
    const a = entry.childRects[i];
    const b = entry.childRects[i + 1];
    const horizontalGap = b.left - (a.left + a.width);
    if (horizontalGap > 0 && Math.abs(b.top - a.top) < Math.max(a.height, b.height)) {
      box.appendChild(
        createSubBox(
          'vl-overlay-gap',
          a.left + a.width - entry.rect.left,
          Math.min(a.top, b.top) - entry.rect.top,
          horizontalGap,
          Math.max(a.height, b.height),
          doc,
        ),
      );
    }
  }
}

export function renderStageOverlays(doc: Document, win: Window): void {
  if (!doc.body) return;
  const entries = collectOverlayEntries(doc, win);

  let root = doc.getElementById(OVERLAY_ROOT_ID);
  if (!root) {
    root = doc.createElement('div');
    root.id = OVERLAY_ROOT_ID;
    root.setAttribute('data-viewport-overlay', 'true');
    root.style.pointerEvents = 'none';
    doc.body.appendChild(root);
  } else {
    root.replaceChildren();
  }

  for (const entry of entries) {
    const box = createSubBox(
      `vl-overlay-box vl-overlay-box--${entry.kind}`,
      entry.rect.left,
      entry.rect.top,
      entry.rect.width,
      entry.rect.height,
      doc,
    );

    if (entry.kind === 'grid') {
      appendGridGuides(box, entry, doc);
    } else if (entry.kind === 'flex') {
      appendFlexGuides(box, entry, doc);
    }

    const badge = doc.createElement('span');
    badge.className = `vl-overlay-badge vl-overlay-badge--${entry.kind}`;
    badge.textContent = entry.badge;
    if (entry.rect.top < 18) {
      badge.style.transform = 'translateY(0)';
    }
    box.appendChild(badge);
    root.appendChild(box);
  }
}
