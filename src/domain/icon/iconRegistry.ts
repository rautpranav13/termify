import type { PresetIconRef } from '../model';

export interface ResolvedIconRef {
  readonly id: string;
  readonly fallbackId: string;
}

export interface IconRegistry {
  resolveIcon(icon: PresetIconRef): ResolvedIconRef;
}
