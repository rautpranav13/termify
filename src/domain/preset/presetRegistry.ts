import type { PresetCategory, TerminalPreset } from '../model';

export interface PresetRegistrySnapshot {
  readonly categories: readonly PresetCategory[];
  readonly presets: readonly TerminalPreset[];
}

export interface PresetRegistry {
  loadSnapshot(): Promise<PresetRegistrySnapshot>;
}
