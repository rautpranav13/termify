import { describe, expect, it } from 'vitest';

import { createBuiltinPresetRegistry } from '../../src/generated';

describe('generated built-in preset registry', () => {
  it('loads the bundled category and preset catalogs', async () => {
    const registry = createBuiltinPresetRegistry();
    const snapshot = await registry.loadSnapshot();

    expect(snapshot.categories).toHaveLength(9);
    expect(snapshot.presets).toHaveLength(25);
  });

  it('keeps category ordering stable for Quick Pick grouping', async () => {
    const snapshot = await createBuiltinPresetRegistry().loadSnapshot();

    expect(snapshot.categories.map((category) => category.id)).toEqual([
      'source-control',
      'package-managers',
      'frameworks',
      'runtimes',
      'mobile',
      'containers',
      'cloud',
      'data',
      'infrastructure'
    ]);
  });

  it('keeps built-in preset label ordering stable for search and recents ranking', async () => {
    const snapshot = await createBuiltinPresetRegistry().loadSnapshot();

    expect(snapshot.presets.map((preset) => preset.id)).toEqual([
      'builtin.angular',
      'builtin.aws',
      'builtin.azure',
      'builtin.bun',
      'builtin.docker',
      'builtin.firebase',
      'builtin.flutter.doctor',
      'builtin.git.status',
      'builtin.github',
      'builtin.go',
      'builtin.java',
      'builtin.kubernetes',
      'builtin.mongodb',
      'builtin.nextjs',
      'builtin.node',
      'builtin.npm',
      'builtin.pnpm',
      'builtin.postgresql',
      'builtin.python',
      'builtin.react',
      'builtin.redis',
      'builtin.rust',
      'builtin.terraform',
      'builtin.vue',
      'builtin.yarn'
    ]);
  });
});
