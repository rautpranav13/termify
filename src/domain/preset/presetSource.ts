export const PRESET_SOURCE_KINDS = ['builtin', 'user', 'workspace', 'project', 'imported'] as const;

export type PresetSourceKind = (typeof PRESET_SOURCE_KINDS)[number];

export interface PresetSource {
  readonly kind: PresetSourceKind;
  readonly label: string;
  readonly priority: number;
}
