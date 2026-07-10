import assert from 'node:assert/strict';

import * as vscode from 'vscode';

const REQUIRED_COMMANDS = [
  'termify.newTerminal',
  'termify.newTerminalFromPreset',
  'termify.repeatLastTerminal',
  'termify.manageFavorites',
  'termify.importPresets',
  'termify.exportPresets',
  'termify.openSettings',
  'termify.validatePresets'
] as const;

interface CommandContribution {
  readonly command: string;
  readonly title: string;
  readonly category?: string;
}

interface ExtensionPackageJson {
  readonly contributes?: {
    readonly commands?: readonly CommandContribution[];
  };
}

export async function run(): Promise<void> {
  const extension = vscode.extensions.getExtension('rautpranav.termify');
  if (extension === undefined) {
    throw new Error('Expected the Termify development extension to load');
  }

  const packageJson = extension.packageJSON as ExtensionPackageJson;
  const contributedCommands = packageJson.contributes?.commands ?? [];
  const commandSet = new Set(contributedCommands.map((command) => command.command));

  for (const command of REQUIRED_COMMANDS) {
    assert.equal(commandSet.has(command), true, `Expected command ${command} to be contributed`);
  }

  await extension.activate();
  assert.equal(extension.isActive, true, 'Expected the Termify extension to activate');

  const registeredCommands = new Set(await vscode.commands.getCommands(true));
  for (const command of REQUIRED_COMMANDS) {
    assert.equal(
      registeredCommands.has(command),
      true,
      `Expected command ${command} to be registered`
    );
  }
}
