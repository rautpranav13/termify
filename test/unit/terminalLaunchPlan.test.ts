import { describe, expect, it } from 'vitest';

import { createBuiltinPresetRegistry } from '../../src/generated';
import { createTerminalLaunchPlan } from '../../src/infrastructure/vscode';

describe('terminal launch planning', () => {
  it('creates launch plans for every built-in preset', async () => {
    const snapshot = await createBuiltinPresetRegistry().loadSnapshot();
    const plans = snapshot.presets.map((preset) => createTerminalLaunchPlan(preset, 'panel'));

    expect(plans).toHaveLength(25);
    expect(plans.every((plan) => plan.name.length > 0)).toBe(true);
    expect(plans.every((plan) => plan.location === 'panel')).toBe(true);
    expect(plans.every((plan) => plan.icon.fallback.length > 0)).toBe(true);
    expect(plans.every((plan) => plan.colorId.startsWith('termify.color.'))).toBe(true);
  });

  it('preserves Git startup command details', async () => {
    const snapshot = await createBuiltinPresetRegistry().loadSnapshot();
    const git = snapshot.presets.find((preset) => preset.id === 'builtin.git.status');
    if (git === undefined) {
      throw new Error('Expected built-in Git preset.');
    }

    const plan = createTerminalLaunchPlan(git, 'editor');

    expect(plan).toMatchObject({
      presetId: 'builtin.git.status',
      name: 'Git',
      cwd: '${workspaceFolder}',
      location: 'editor',
      startup: {
        mode: 'shellIntegration',
        executable: 'git',
        args: ['status']
      }
    });
  });
});
