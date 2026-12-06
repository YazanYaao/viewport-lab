export interface StageDimensions {
  width: number;
  height: number;
}

export interface BreakpointPreset extends StageDimensions {
  id: 'mobile' | 'tablet' | 'desktop';
  label: string;
}

export const BREAKPOINT_PRESETS: BreakpointPreset[] = [
  { id: 'mobile', label: 'Mobile', width: 375, height: 560 },
  { id: 'tablet', label: 'Tablet', width: 768, height: 540 },
  { id: 'desktop', label: 'Desktop', width: 1280, height: 560 },
];

export const STAGE_BOUNDS = {
  minWidth: 280,
  maxWidth: 1440,
  minHeight: 260,
  maxHeight: 900,
} as const;

export function clampStageDimensions(dimensions: StageDimensions): StageDimensions {
  return {
    width: Math.max(
      STAGE_BOUNDS.minWidth,
      Math.min(STAGE_BOUNDS.maxWidth, Math.round(dimensions.width)),
    ),
    height: Math.max(
      STAGE_BOUNDS.minHeight,
      Math.min(STAGE_BOUNDS.maxHeight, Math.round(dimensions.height)),
    ),
  };
}
