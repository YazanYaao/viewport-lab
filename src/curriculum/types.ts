export type ModuleId =
  | 'flexbox'
  | 'grid'
  | 'media-queries'
  | 'container-queries'
  | 'fluid-units';

export type WorkspaceMode = 'challenge' | 'sandbox';

export interface ModuleDefinition {
  id: ModuleId;
  name: string;
}

export interface SandboxScaffold {
  id: ModuleId;
  moduleId: ModuleId;
  title: string;
  description: string;
  htmlScaffold: string;
  starterCss: string;
}

export interface CheckMeasurementContext {
  doc: Document;
  win: Window;
  breakpointWidth: number;
}

export interface CheckDefinition {
  id: string;
  label: string;
  breakpoint: number;
  evaluate: (ctx: CheckMeasurementContext) => { passed: boolean; reason?: string };
}

export interface CheckResult {
  checkId: string;
  label: string;
  breakpoint: number;
  passed: boolean;
  reason?: string;
}

export interface ChallengeDefinition {
  id: string;
  moduleId: ModuleId;
  title: string;
  difficulty: 'Starter' | 'Core' | 'Pattern';
  summary: string;
  goal: string;
  htmlScaffold: string;
  starterCss: string;
  targetCss: string;
  checks: CheckDefinition[];
}
