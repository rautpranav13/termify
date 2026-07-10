import type { PresetCollection } from './presetCollection';

export function serializePresetCollection(collection: PresetCollection): string {
  return `${JSON.stringify(collection, null, 2)}\n`;
}

export function deserializePresetCollection(serialized: string): unknown {
  return JSON.parse(serialized) as unknown;
}
