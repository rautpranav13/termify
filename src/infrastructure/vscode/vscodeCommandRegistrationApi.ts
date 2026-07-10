import * as vscode from 'vscode';

import type { CommandRegistrationApi } from '../../presentation/commands';

export class VscodeCommandRegistrationApi implements CommandRegistrationApi {
  public registerCommand(
    command: string,
    callback: (...args: readonly unknown[]) => unknown
  ): vscode.Disposable {
    return vscode.commands.registerCommand(command, (...args: readonly unknown[]) =>
      callback(...args)
    );
  }
}
