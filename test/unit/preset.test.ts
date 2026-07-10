import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import {
  InMemoryPresetRegistry,
  deserializePresetCollection,
  serializePresetCollection,
  validatePresetCollection,
  type PresetCollection
} from '../../src/domain/preset';

function readJson(path: string): unknown {
  return JSON.parse(readFileSync(path, 'utf8')) as unknown;
}

function readValidCollection(path: string): PresetCollection {
  const result = validatePresetCollection(readJson(path));
  if (!result.validation.valid || result.collection === undefined) {
    throw new Error(`Invalid fixture ${path}: ${JSON.stringify(result.validation.issues)}`);
  }

  return result.collection;
}

describe('preset validation', () => {
  it('validates the built-in category catalog', () => {
    const result = validatePresetCollection(readJson('presets/categories/builtin.json'));

    expect(result.validation).toEqual({ valid: true, issues: [] });
    expect(result.collection?.categories).toHaveLength(9);
  });

  it('validates the built-in preset catalog against categories', () => {
    const categories = readValidCollection('presets/categories/builtin.json');
    const presets = readValidCollection('presets/builtin/core.json');

    const combined: PresetCollection = {
      schemaVersion: 1,
      categories: categories.categories,
      presets: presets.presets
    };

    const result = validatePresetCollection(combined);

    expect(result.validation).toEqual({ valid: true, issues: [] });
    expect(result.collection?.presets).toHaveLength(25);
  });

  it('reports malformed presets without throwing', () => {
    const result = validatePresetCollection({
      schemaVersion: 1,
      categories: [],
      presets: [{ id: '', version: '1', categoryId: 'missing' }]
    });

    expect(result.validation.valid).toBe(false);
    expect(result.validation.issues.length).toBeGreaterThan(1);
  });

  it('rejects unknown operating-system override keys', () => {
    const result = validatePresetCollection({
      schemaVersion: 1,
      categories: [
        {
          id: 'runtimes',
          label: 'Runtimes',
          icon: { kind: 'codicon', id: 'code', fallback: 'code' },
          sortOrder: 1
        }
      ],
      presets: [
        {
          id: 'custom.runtime',
          version: 1,
          label: 'Runtime',
          categoryId: 'runtimes',
          icon: { kind: 'codicon', id: 'code', fallback: 'code' },
          color: { id: 'termify.color.default' },
          terminal: { name: 'Runtime' },
          startup: {
            mode: 'shellIntegration',
            executable: 'runtime',
            os: { solaris: { mode: 'none' } }
          }
        }
      ]
    });

    expect(result.validation.valid).toBe(false);
    expect(result.validation.issues).toContainEqual({
      path: '$.presets[0].startup.os.solaris',
      message: 'Expected a supported operating system key.',
      severity: 'error'
    });
  });

  it('rejects invalid shell override containers', () => {
    const result = validatePresetCollection({
      schemaVersion: 1,
      categories: [
        {
          id: 'runtimes',
          label: 'Runtimes',
          icon: { kind: 'codicon', id: 'code', fallback: 'code' },
          sortOrder: 1
        }
      ],
      presets: [
        {
          id: 'custom.runtime',
          version: 1,
          label: 'Runtime',
          categoryId: 'runtimes',
          icon: { kind: 'codicon', id: 'code', fallback: 'code' },
          color: { id: 'termify.color.default' },
          terminal: { name: 'Runtime' },
          startup: {
            mode: 'shellIntegration',
            executable: 'runtime',
            shell: 'zsh'
          }
        }
      ]
    });

    expect(result.validation.valid).toBe(false);
    expect(result.validation.issues).toContainEqual({
      path: '$.presets[0].startup.shell',
      message: 'Expected an object.',
      severity: 'error'
    });
  });
});

describe('preset serialization', () => {
  it('round-trips preset collections through JSON', () => {
    const collection = readValidCollection('presets/categories/builtin.json');
    const serialized = serializePresetCollection(collection);
    const result = validatePresetCollection(deserializePresetCollection(serialized));

    expect(result.validation).toEqual({ valid: true, issues: [] });
    expect(result.collection).toEqual(collection);
  });
});

describe('preset registry', () => {
  it('merges collections by documented source priority', async () => {
    const category = {
      id: 'runtimes',
      label: 'Runtimes',
      icon: { kind: 'codicon' as const, id: 'code', fallback: 'code' },
      sortOrder: 1
    };
    const builtinPreset = {
      id: 'preset.node',
      version: 1,
      label: 'Node',
      categoryId: 'runtimes',
      icon: { kind: 'codicon' as const, id: 'code', fallback: 'code' },
      color: { id: 'termify.color.node' },
      terminal: { name: 'Node' }
    };
    const userPreset = {
      ...builtinPreset,
      label: 'Node Custom',
      terminal: { name: 'Node Custom' }
    };

    const registry = new InMemoryPresetRegistry([
      {
        sourceId: 'builtin',
        priority: 5,
        collection: { schemaVersion: 1, categories: [category], presets: [builtinPreset] }
      },
      {
        sourceId: 'user',
        priority: 3,
        collection: { schemaVersion: 1, categories: [], presets: [userPreset] }
      }
    ]);

    const snapshot = await registry.loadSnapshot();

    expect(snapshot.categories).toEqual([category]);
    expect(snapshot.presets).toEqual([userPreset]);
  });

  it('caches immutable registry snapshots', async () => {
    const registry = new InMemoryPresetRegistry([
      {
        sourceId: 'empty',
        priority: 1,
        collection: { schemaVersion: 1, categories: [], presets: [] }
      }
    ]);

    const first = await registry.loadSnapshot();
    const second = await registry.loadSnapshot();

    expect(second).toBe(first);
  });
});
