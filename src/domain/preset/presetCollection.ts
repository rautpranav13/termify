import type { PresetCategory, TerminalPreset } from '../model';

export interface PresetCollection {
  readonly schemaVersion: 1;
  readonly categories: readonly PresetCategory[];
  readonly presets: readonly TerminalPreset[];
}

export interface PresetCollectionSource {
  readonly sourceId: string;
  readonly priority: number;
  readonly collection: PresetCollection;
}
