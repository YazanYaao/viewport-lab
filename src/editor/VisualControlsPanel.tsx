import { Sliders } from 'lucide-react';
import type { VisualControlsState } from './cssSync';

interface VisualControlsPanelProps {
  controls: VisualControlsState;
  hasSyntaxError: boolean;
  onPatch: (patch: Partial<VisualControlsState>) => void;
}

interface RangeControlProps {
  label: string;
  value: number;
  unit?: string;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}

function RangeControl({
  label,
  value,
  unit = 'px',
  min,
  max,
  step,
  onChange,
}: RangeControlProps) {
  return (
    <label className="block">
      <div className="flex justify-between text-slate-300">
        <span>{label}</span>
        <span className="font-mono text-sky-300">
          {value}
          {unit}
        </span>
      </div>
      <input
        type="range"
        aria-label={label}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-sky-400"
      />
    </label>
  );
}

export function VisualControlsPanel({
  controls,
  hasSyntaxError,
  onPatch,
}: VisualControlsPanelProps) {
  return (
    <div className="h-full space-y-2.5 overflow-y-auto rounded-lg border border-slate-800 bg-slate-950/70 p-3 text-xs">
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          <Sliders className="h-3.5 w-3.5 text-sky-400" />
          Visual Controls
        </span>
        {hasSyntaxError && (
          <span className="font-mono text-[10px] text-amber-400">Sync paused</span>
        )}
      </div>

      <RangeControl
        label="Gap"
        value={controls.gap}
        min={0}
        max={48}
        step={2}
        onChange={(gap) => onPatch({ gap })}
      />

      <RangeControl
        label="Card Min Width"
        value={controls.cardMinWidth}
        min={120}
        max={360}
        step={10}
        onChange={(cardMinWidth) => onPatch({ cardMinWidth })}
      />

      <RangeControl
        label="@media Breakpoint"
        value={controls.breakpoint}
        min={360}
        max={1024}
        step={20}
        onChange={(breakpoint) => onPatch({ breakpoint })}
      />

      <div className="flex items-center justify-between gap-2 pt-0.5">
        <span className="text-slate-300">flex-direction</span>
        <button
          type="button"
          aria-label="flex-direction"
          onClick={() =>
            onPatch({
              flexDirection: controls.flexDirection === 'row' ? 'column' : 'row',
            })
          }
          className="rounded border border-slate-700 bg-slate-800 px-2 py-0.5 font-mono text-[11px] text-sky-300 hover:bg-slate-700"
        >
          {controls.flexDirection}
        </button>
      </div>

      <div className="flex items-center justify-between gap-2">
        <span className="text-slate-300">flex-wrap</span>
        <button
          type="button"
          aria-label="flex-wrap"
          onClick={() => onPatch({ wrap: !controls.wrap })}
          className={`rounded border px-2 py-0.5 font-mono text-[11px] ${
            controls.wrap
              ? 'border-sky-500/40 bg-sky-500/20 text-sky-300'
              : 'border-slate-700 bg-slate-800 text-slate-400'
          }`}
        >
          {controls.wrap ? 'wrap' : 'nowrap'}
        </button>
      </div>
    </div>
  );
}
