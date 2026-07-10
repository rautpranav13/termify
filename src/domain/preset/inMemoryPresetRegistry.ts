import type { PresetCategory, TerminalPreset } from '../model';
import type { PresetCollectionSource } from './presetCollection';
import type { PresetRegistry, PresetRegistrySnapshot } from './presetRegistry';

const SOURCE_PRIORITY_DESCENDING = (
  left: PresetCollectionSource,
  right: PresetCollectionSource
): number => {
  return right.priority - left.priority;
};

export class InMemoryPresetRegistry implements PresetRegistry {
  private snapshot: PresetRegistrySnapshot | undefined;

  public constructor(private readonly sources: readonly PresetCollectionSource[]) {}

  public loadSnapshot(): Promise<PresetRegistrySnapshot> {
    if (this.snapshot !== undefined) {
      return Promise.resolve(this.snapshot);
    }

    const categoriesById = new Map<string, PresetCategory>();
    const presetsById = new Map<string, TerminalPreset>();

    for (const source of [...this.sources].sort(SOURCE_PRIORITY_DESCENDING)) {
      for (const category of source.collection.categories) {
        categoriesById.set(category.id, category);
      }

      for (const preset of source.collection.presets) {
        presetsById.set(preset.id, preset);
      }
    }

    this.snapshot = {
      categories: [...categoriesById.values()].sort(
        (left, right) => left.sortOrder - right.sortOrder
      ),
      presets: [...presetsById.values()].sort((left, right) =>
        left.label.localeCompare(right.label)
      )
    };

    return Promise.resolve(this.snapshot);
  }
}
