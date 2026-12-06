export const OVERLAY_ROOT_ID = 'viewport-lab-overlay-root';

export type OverlayKind = 'flex' | 'grid' | 'container';

export interface OverlayEntry {
  kind: OverlayKind;
  rect: { left: number; top: number; width: number; height: number };
  badge: string;
  gap: { column: number; row: number };
  tracks?: {
    columns: number[];
    rows: number[];
  };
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
  background: rgba(56, 189, 248, 0.05);
}
.vl-overlay-box--grid {
  border: 1.5px dashed rgba(168, 85, 247, 0.85);
  background: rgba(168, 85, 247, 0.05);
}
.vl-overlay-box--container {
  border: 1.5px solid rgba(52, 211, 153, 0.9);
  background: rgba(52, 211, 153, 0.04);
}
.vl-overlay-track {
  position: absolute;
  box-sizing: border-box;
  border: 1px dotted rgba(192, 132, 252, 0.55);
  pointer-events: none;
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
    .filter((num) => !Number.isNaN(num) && num > 0);
}

function formatGapLabel(colGap: number, rowGap: number): string {
  return colGap === rowGap ? `${colGap}px` : `${rowGap}px ${colGap}px`;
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

    const boxRect = {
      left: Math.round(rect.left),
      top: Math.round(rect.top),
      width: Math.round(rect.width),
      height: Math.round(rect.height),
    };
    const colGap = parsePxNumber(style.columnGap);
    const rowGap = parsePxNumber(style.rowGap);

    if (style.containerType === 'inline-size' || style.containerType === 'size') {
      const namePart =
        style.containerName && style.containerName !== 'none'
          ? ` ${style.containerName}`
          : '';
      entries.push({
        kind: 'container',
        rect: boxRect,
        badge: `@container${namePart} · ${boxRect.width}px`,
        gap: { column: colGap, row: rowGap },
      });
    }

    if (style.display === 'flex' || style.display === 'inline-flex') {
      entries.push({
        kind: 'flex',
        rect: boxRect,
        badge: `${style.display} · gap ${formatGapLabel(colGap, rowGap)}`,
        gap: { column: colGap, row: rowGap },
      });
    } else if (style.display === 'grid' || style.display === 'inline-grid') {
      const columns = parseTrackSizes(style.gridTemplateColumns);
      const rows = parseTrackSizes(style.gridTemplateRows);
      entries.push({
        kind: 'grid',
        rect: boxRect,
        badge: `${style.display} · gap ${formatGapLabel(colGap, rowGap)}`,
        gap: { column: colGap, row: rowGap },
        tracks: { columns, rows },
      });
    }
  }

  return entries;
}

export function clearStageOverlays(doc: Document): void {
  doc.getElementById(OVERLAY_ROOT_ID)?.remove();
}

export function renderStageOverlays(doc: Document, win: Window): void {
  if (!doc.body) return;
  const entries = collectOverlayEntries(doc, win);

  let root = doc.getElementById(OVERLAY_ROOT_ID);
  if (!root) {
    root = doc.createElement('div');
    root.id = OVERLAY_ROOT_ID;
    root.setAttribute('data-viewport-overlay', 'true');
    root.style.position = 'fixed';
    root.style.inset = '0';
    root.style.pointerEvents = 'none';
    doc.body.appendChild(root);
  } else {
    root.replaceChildren();
  }

  for (const entry of entries) {
    const box = doc.createElement('div');
    box.className = `vl-overlay-box vl-overlay-box--${entry.kind}`;
    box.style.left = `${entry.rect.left}px`;
    box.style.top = `${entry.rect.top}px`;
    box.style.width = `${entry.rect.width}px`;
    box.style.height = `${entry.rect.height}px`;

    if (entry.kind === 'grid' && entry.tracks && entry.tracks.columns.length > 0) {
      let xOffset = 0;
      for (const colWidth of entry.tracks.columns) {
        const track = doc.createElement('div');
        track.className = 'vl-overlay-track';
        track.style.left = `${xOffset}px`;
        track.style.top = '0px';
        track.style.width = `${Math.round(colWidth)}px`;
        track.style.height = `${entry.rect.height}px`;
        box.appendChild(track);
        xOffset += colWidth + entry.gap.column;
      }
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
