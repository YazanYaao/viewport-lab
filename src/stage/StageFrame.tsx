import { buildStageDocument } from './buildStageDocument';

interface StageFrameProps {
  html: string;
  css: string;
  width: number;
  height: number;
}

export function StageFrame({ html, css, width, height }: StageFrameProps) {
  const srcDoc = buildStageDocument(html, css);

  return (
    <div className="relative inline-flex flex-col items-start select-none">
      <div className="mb-1.5 flex w-full items-center justify-between gap-2 font-mono text-[11px] text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          Stage
        </span>
        <span className="rounded border border-slate-700/80 bg-slate-800/90 px-2 py-0.5 text-sky-300">
          {width} × {height} px
        </span>
      </div>

      <div
        className="relative overflow-hidden rounded-lg border border-slate-700 bg-slate-900 shadow-2xl"
        style={{ width: `${width}px`, height: `${height}px` }}
      >
        <iframe
          title="Stage"
          srcDoc={srcDoc}
          sandbox="allow-same-origin"
          className="h-full w-full border-0 bg-slate-900"
        />
      </div>
    </div>
  );
}
