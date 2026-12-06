// PROTOTYPE ONLY — Shared same-origin iframe Stage frame with drag handles & W × H readout.
import { useRef, useState } from 'react';
import { buildStageSrcDoc } from './mockData';

interface StageIframeProps {
  html: string;
  css: string;
  width: number;
  height: number;
  onResize: (width: number, height: number) => void;
  showOverlay: boolean;
  label?: string;
}

export function StageIframe({
  html,
  css,
  width,
  height,
  onResize,
  showOverlay,
  label,
}: StageIframeProps) {
  const [dragging, setDragging] = useState<'width' | 'height' | 'corner' | null>(null);
  const startRef = useRef({ x: 0, y: 0, w: width, h: height });

  const startDrag = (mode: 'width' | 'height' | 'corner', e: React.PointerEvent) => {
    e.preventDefault();
    startRef.current = { x: e.clientX, y: e.clientY, w: width, h: height };
    setDragging(mode);

    const onMove = (ev: PointerEvent) => {
      const dx = ev.clientX - startRef.current.x;
      const dy = ev.clientY - startRef.current.y;
      const nextW =
        mode === 'height'
          ? startRef.current.w
          : Math.max(280, Math.min(1440, Math.round(startRef.current.w + dx)));
      const nextH =
        mode === 'width'
          ? startRef.current.h
          : Math.max(260, Math.min(900, Math.round(startRef.current.h + dy)));
      onResize(nextW, nextH);
    };

    const onUp = () => {
      setDragging(null);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const srcDoc = buildStageSrcDoc(html, css, showOverlay);

  return (
    <div className="relative inline-flex flex-col items-start select-none">
      {/* Frame header badge */}
      <div className="mb-1.5 flex w-full items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          {label ?? 'Stage (iframe)'}
        </span>
        <span className="rounded bg-slate-800/90 px-2 py-0.5 text-sky-300 border border-slate-700/80">
          {width} × {height} px
        </span>
      </div>

      {/* Iframe + Resize Handles */}
      <div className="relative flex">
        <div
          className="relative overflow-hidden rounded-lg border border-slate-700 bg-slate-900 shadow-2xl"
          style={{ width: `${width}px`, height: `${height}px` }}
        >
          <iframe
            title="viewport-lab stage"
            srcDoc={srcDoc}
            sandbox="allow-same-origin"
            className={`h-full w-full border-0 bg-slate-900 ${
              dragging ? 'pointer-events-none' : ''
            }`}
          />
        </div>

        {/* Right width resize handle */}
        <button
          type="button"
          aria-label="Resize Stage width"
          onPointerDown={(e) => startDrag('width', e)}
          className="ml-1 flex w-3 cursor-ew-resize items-center justify-center rounded bg-slate-800/70 hover:bg-sky-500/40 transition-colors"
          title="Drag to resize Stage width"
        >
          <span className="h-10 w-1 rounded-full bg-slate-500" />
        </button>

        {/* Bottom height resize handle */}
        <button
          type="button"
          aria-label="Resize Stage height"
          onPointerDown={(e) => startDrag('height', e)}
          className="absolute -bottom-4 left-0 flex h-3 items-center justify-center rounded bg-slate-800/70 hover:bg-sky-500/40 transition-colors cursor-ns-resize"
          style={{ width: `${width}px` }}
          title="Drag to resize Stage height"
        >
          <span className="h-1 w-10 rounded-full bg-slate-500" />
        </button>

        {/* Corner resize handle */}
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
