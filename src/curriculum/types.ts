export type ModuleId =
  | 'flexbox'
  | 'grid'
  | 'media-queries'
  | 'container-queries'
  | 'fluid-units';

export interface ModuleDefinition {
  id: ModuleId;
  name: string;
  shortDesc: string;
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
}
