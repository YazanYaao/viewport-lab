import { useCallback, useEffect, useRef, useState } from 'react';
import { clampStageDimensions, type StageDimensions } from './breakpoints';
import { buildStageDocument } from './buildStageDocument';
import { clearStageOverlays, renderStageOverlays } from './stageOverlay';

type DragAxis = 'width' | 'height' | 'corner';

interface StageProps extends StageDimensions {
  html: string;
  css: string;
  showOverlay: boolean;
  onResize: (next: StageDimensions) => void;
}

export function Stage({ html, css, width, height, showOverlay, onResize }: StageProps) {
  const [dragging, setDragging] = useState<DragAxis | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const cleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      cleanupRef.current?.();
    };
  }, []);

  const iframeListenersCleanupRef = useRef<(() => void) | null>(null);

  const syncOverlays = useCallback(() => {
    const iframe = iframeRef.current;
    const doc = iframe?.contentDocument;
    const win = iframe?.contentWindow;
    if (!doc || !win) return;

    if (showOverlay) {
      renderStageOverlays(doc, win);
    } else {
      clearStageOverlays(doc);
    }
  }, [showOverlay]);

  const attachIframeOverlayListeners = useCallback(() => {
    iframeListenersCleanupRef.current?.();
    iframeListenersCleanupRef.current = null;

    const iframe = iframeRef.current;
    const doc = iframe?.contentDocument;
    const win = iframe?.contentWindow;
    if (!doc || !win || !showOverlay) return;

    const onScrollOrResize = () => renderStageOverlays(doc, win);
    win.addEventListener('scroll', onScrollOrResize, { passive: true });
    win.addEventListener('resize', onScrollOrResize, { passive: true });

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && doc.body) {
      observer = new ResizeObserver(onScrollOrResize);
      observer.observe(doc.body);
    }

    iframeListenersCleanupRef.current = () => {
      win.removeEventListener('scroll', onScrollOrResize);
      win.removeEventListener('resize', onScrollOrResize);
      observer?.disconnect();
    };
  }, [showOverlay]);

  useEffect(() => {
    syncOverlays();
    attachIframeOverlayListeners();
    return () => {
      iframeListenersCleanupRef.current?.();
      iframeListenersCleanupRef.current = null;
    };
  }, [syncOverlays, attachIframeOverlayListeners, width, height, html, css]);

  const startDrag = (axis: DragAxis, e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    cleanupRef.current?.();

    const startX = e.clientX;
    const startY = e.clientY;
    const startW = width;
    const startH = height;
    const scrollParent = rootRef.current?.closest('main');
    // When horizontally centered via mx-auto, width growth splits evenly across left/right edges.
    const isCentered =
      scrollParent != null &&
      scrollParent.clientWidth > 0 &&
      scrollParent.clientWidth > startW + 48;
    const widthFactor = isCentered ? 2 : 1;

    setDragging(axis);

    const onMove = (ev: PointerEvent) => {
      const dx = (ev.clientX - startX) * widthFactor;
      const dy = ev.clientY - startY;
      const clamped = clampStageDimensions({
        width: axis === 'height' ? startW : startW + dx,
        height: axis === 'width' ? startH : startH + dy,
      });
      onResize(clamped);
    };

    const endDrag = () => {
      setDragging(null);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', endDrag);
      window.removeEventListener('pointercancel', endDrag);
      cleanupRef.current = null;
    };

    cleanupRef.current = endDrag;
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);
  };

  const srcDoc = buildStageDocument(html, css, { showOverlay });

  return (
    <div ref={rootRef} className="relative inline-flex flex-col items-start select-none">
      <div className="mb-1.5 flex w-full items-center justify-between gap-2 font-mono text-[11px] text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          Stage
        </span>
        <span className="rounded border border-slate-700/80 bg-slate-800/90 px-2 py-0.5 text-sky-300">
          {width} × {height} px
        </span>
      </div>

      <div className="relative flex">
        <div
          data-testid="stage-viewport"
          className="relative overflow-hidden rounded-lg border border-slate-700 bg-slate-900 shadow-2xl"
          style={{ width: `${width}px`, height: `${height}px` }}
        >
          <iframe
            ref={iframeRef}
            title="Stage"
            srcDoc={srcDoc}
            onLoad={() => {
              syncOverlays();
              attachIframeOverlayListeners();
            }}
            sandbox="allow-same-origin"
            className={`h-full w-full border-0 bg-slate-900 ${
              dragging ? 'pointer-events-none' : ''
            }`}
          />
        </div>

        {/* Width drag handle */}
        <button
          type="button"
          aria-label="Resize Stage width"
          onPointerDown={(e) => startDrag('width', e)}
          className="ml-1 flex w-3 cursor-ew-resize items-center justify-center rounded bg-slate-800/70 transition-colors hover:bg-sky-500/40"
          title="Drag to resize Stage width"
        >
          <span className="h-10 w-1 rounded-full bg-slate-500" />
        </button>

        {/* Height drag handle */}
        <button
          type="button"
          aria-label="Resize Stage height"
          onPointerDown={(e) => startDrag('height', e)}
          className="absolute -bottom-4 left-0 flex h-3 cursor-ns-resize items-center justify-center rounded bg-slate-800/70 transition-colors hover:bg-sky-500/40"
          style={{ width: `${width}px` }}
          title="Drag to resize Stage height"
        >
          <span className="h-1 w-10 rounded-full bg-slate-500" />
        </button>

        {/* Corner drag handle */}
        <button
          type="button"
          aria-label="Resize Stage width and height"
          onPointerDown={(e) => startDrag('corner', e)}
          className="absolute -bottom-4 right-0 h-3 w-3 cursor-nwse-resize rounded-br bg-sky-500/70 hover:bg-sky-400"
          title="Drag corner to resize Stage"
        />
      </div>
    </div>
  );
}
