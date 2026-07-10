export const PRESET_ICON_KINDS = ['themeIcon', 'codicon', 'devicon', 'image', 'emoji'] as const;

export type PresetIconKind = (typeof PRESET_ICON_KINDS)[number];

export interface PresetIconRef {
  readonly kind: PresetIconKind;
  readonly id: string;
  readonly fallback: string;
}

export interface PresetColorRef {
  readonly id: string;
}
