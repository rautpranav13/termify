import type { DisposableLike } from '../../infrastructure/vscode';
import { DisposableStore } from '../../infrastructure/vscode';
import type { CommandRouter } from './commandRouter';
import { COMMAND_METADATA } from './commandMetadata';

export interface CommandRegistrationApi {
  registerCommand(
    command: string,
    callback: (...args: readonly unknown[]) => unknown
  ): DisposableLike;
}

export function registerTermifyCommands(
  api: CommandRegistrationApi,
  router: CommandRouter
): DisposableLike {
  const disposables = new DisposableStore();

  for (const command of COMMAND_METADATA) {
    disposables.add(
      api.registerCommand(command.id, (...args: readonly unknown[]) =>
        router.execute(command.id, args)
      )
    );
  }

  return disposables;
}
