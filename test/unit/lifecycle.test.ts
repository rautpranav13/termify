import { describe, expect, it } from 'vitest';

import type { CommandExecutionResult, CommandUseCases } from '../../src/application';
import { LazyCommandUseCases } from '../../src/application';
import { DisposableStore } from '../../src/infrastructure/vscode';

function result(name: string): Promise<CommandExecutionResult> {
  return Promise.resolve({ handled: true, message: name });
}

function createUseCases(calls: string[]): CommandUseCases {
  return {
    newTerminal: () => {
      calls.push('newTerminal');
      return result('newTerminal');
    },
    newTerminalFromPreset: (presetId: string) => {
      calls.push(`newTerminalFromPreset:${presetId}`);
      return result('newTerminalFromPreset');
    },
    repeatLastTerminal: () => result('repeatLastTerminal'),
    manageFavorites: () => result('manageFavorites'),
    importPresets: () => result('importPresets'),
    exportPresets: () => result('exportPresets'),
    openSettings: () => result('openSettings'),
    validatePresets: () => result('validatePresets')
  };
}

describe('lazy command use cases', () => {
  it('creates the real use cases only on first command execution', async () => {
    const calls: string[] = [];
    let factoryCalls = 0;
    const lazy = new LazyCommandUseCases(() => {
      factoryCalls += 1;
      return createUseCases(calls);
    });

    expect(factoryCalls).toBe(0);

    await lazy.newTerminal();
    await lazy.newTerminalFromPreset('builtin.git.status');

    expect(factoryCalls).toBe(1);
    expect(calls).toEqual(['newTerminal', 'newTerminalFromPreset:builtin.git.status']);
  });
});

describe('disposable store lifecycle', () => {
  it('disposes lifecycle resources once', () => {
    const disposed: string[] = [];
    const store = new DisposableStore();

    store.add({ dispose: () => disposed.push('configuration') });
    store.add({ dispose: () => disposed.push('commands') });
    store.dispose();
    store.dispose();

    expect(disposed).toEqual(['commands', 'configuration']);
  });
});
