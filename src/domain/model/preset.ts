import type { PresetColorRef, PresetIconRef } from './icon';
import type { StartupCommandSpec } from './startupCommand';
import type { TerminalLaunchSpec } from './terminal';
import type { TrustPolicy } from './trust';

export interface PresetMetadata {
  readonly source?: string;
  readonly homepage?: string;
  readonly documentation?: string;
  readonly license?: string;
}

export const PRESET_VISIBILITY_VALUES = ['visible', 'hidden', 'favoriteOnly'] as const;

export type PresetVisibility = (typeof PRESET_VISIBILITY_VALUES)[number];

export interface TerminalPreset {
  readonly id: string;
  readonly version: number;
  readonly label: string;
  readonly description?: string;
  readonly detail?: string;
  readonly categoryId: string;
  readonly groupIds?: readonly string[];
  readonly aliases?: readonly string[];
  readonly tags?: readonly string[];
  readonly icon: PresetIconRef;
  readonly color: PresetColorRef;
  readonly terminal: TerminalLaunchSpec;
  readonly startup?: StartupCommandSpec;
  readonly env?: Readonly<Record<string, string | null>>;
  readonly variables?: Readonly<Record<string, string>>;
  readonly visibility?: PresetVisibility;
  readonly trust?: TrustPolicy;
  readonly metadata?: PresetMetadata;
}

export interface PresetCategory {
  readonly id: string;
  readonly label: string;
  readonly description?: string;
  readonly icon: PresetIconRef;
  readonly sortOrder: number;
}
