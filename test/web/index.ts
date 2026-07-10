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

function assert(condition: boolean, message: string): void {
  if (!condition) {
    throw new Error(message);
  }
}

function getTermifyExtension(): vscode.Extension<unknown> {
  const extension = vscode.extensions.getExtension('rautpranav.termify');
  if (extension === undefined) {
    throw new Error('Expected the Termify web development extension to load');
  }

  return extension;
}

export async function run(): Promise<void> {
  const extension = getTermifyExtension();

  const packageJson = extension.packageJSON as ExtensionPackageJson;
  const contributedCommands = packageJson.contributes?.commands ?? [];
  const commandSet = new Set(contributedCommands.map((command) => command.command));

  for (const command of REQUIRED_COMMANDS) {
    assert(commandSet.has(command), `Expected command ${command} to be contributed`);
  }

  await extension.activate();
  assert(extension.isActive, 'Expected the Termify web extension to activate');

  const registeredCommands = new Set(await vscode.commands.getCommands(true));
  for (const command of REQUIRED_COMMANDS) {
    assert(registeredCommands.has(command), `Expected command ${command} to be registered`);
  }
}
