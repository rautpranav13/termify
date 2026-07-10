import { describe, expect, it } from 'vitest';

import type { PresetCategory, TerminalPreset } from '../../src/domain/model';
import { PresetQuickPickPresenter } from '../../src/presentation/quickpick';

function createPreset(index: number): TerminalPreset {
  return {
    id: `preset.${String(index)}`,
    version: 1,
    label: `Preset ${String(index).padStart(4, '0')}`,
    categoryId: 'runtimes',
    icon: { kind: 'codicon', id: 'terminal', fallback: 'terminal' },
    color: { id: 'termify.color.default' },
    terminal: { name: `Preset ${String(index)}` },
    aliases: [`alias-${String(index)}`]
  };
}

describe('Quick Pick performance', () => {
  it('creates picker items for 1,000 presets within the documented budget', () => {
    const category: PresetCategory = {
      id: 'runtimes',
      label: 'Runtimes',
      icon: { kind: 'codicon', id: 'code', fallback: 'code' },
      sortOrder: 1
    };
    const presets = Array.from({ length: 1000 }, (_, index) => createPreset(index));
    const presenter = new PresetQuickPickPresenter();
    const start = performance.now();

    const items = presenter.createItems(
      { categories: [category], presets },
      { favoritePresetIds: ['preset.999'], recentPresetIds: ['preset.998'], showRecent: true }
    );

    const duration = performance.now() - start;
    expect(items).toHaveLength(1002);
    expect(items[0]?.presetId).toBe('preset.999');
    expect(items[0]?.section).toBe('favorites');
    expect(items[1]?.section).toBe('recent');
    expect(duration).toBeLessThan(100);
  });
});
