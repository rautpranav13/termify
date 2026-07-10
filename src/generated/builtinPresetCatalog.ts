import categoriesCatalog from '../../presets/categories/builtin.json';
import corePresetCatalog from '../../presets/builtin/core.json';
import {
  InMemoryPresetRegistry,
  validatePresetCollection,
  type PresetCollection
} from '../domain/preset';

function readCollection(value: unknown, source: string): PresetCollection {
  const result = validatePresetCollection(value);
  if (!result.validation.valid || result.collection === undefined) {
    throw new Error(
      `Invalid built-in preset catalog ${source}: ${JSON.stringify(result.validation.issues)}`
    );
  }

  return result.collection;
}

export function createBuiltinPresetRegistry(): InMemoryPresetRegistry {
  return new InMemoryPresetRegistry([
    {
      sourceId: 'builtin-categories',
      priority: 5,
      collection: readCollection(categoriesCatalog, 'presets/categories/builtin.json')
    },
    {
      sourceId: 'builtin-core',
      priority: 5,
      collection: readCollection(corePresetCatalog, 'presets/builtin/core.json')
    }
  ]);
}
