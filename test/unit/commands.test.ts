import { describe, expect, it } from 'vitest';

import type {
  CommandUseCases,
  ErrorHandler,
  Logger,
  TelemetryService
} from '../../src/application';
import { InvalidCommandArgumentError } from '../../src/application';
import { TERMIFY_COMMAND_IDS } from '../../src/domain/command';
import type { DisposableLike } from '../../src/infrastructure/vscode';
import {
  COMMAND_CONTRIBUTIONS,
  COMMAND_METADATA,
  CommandRouter,
  registerTermifyCommands,
  type CommandRegistrationApi
} from '../../src/presentation/commands';

class RecordingLogger implements Logger {
  public readonly infos: string[] = [];
  public readonly errors: readonly string[] = [];

  public info(message: string): void {
    this.infos.push(message);
  }

  public warn(): void {
    return;
  }

  public error(message: string): void {
    (this.errors as string[]).push(message);
  }
}

class RecordingTelemetry implements TelemetryService {
  public readonly events: {
    readonly name: string;
    readonly properties?: Readonly<Record<string, string>>;
  }[] = [];

  public recordEvent(name: string, properties?: Readonly<Record<string, string>>): void {
    this.events.push(properties === undefined ? { name } : { name, properties });
  }
}

class RecordingErrorHandler implements ErrorHandler {
  public readonly errors: unknown[] = [];

  public handle(error: unknown): void {
    this.errors.push(error);
  }
}

class RecordingRegistrationApi implements CommandRegistrationApi {
  public readonly registered: string[] = [];
  public readonly disposed: string[] = [];

  public registerCommand(command: string): DisposableLike {
    this.registered.push(command);
    return {
      dispose: () => this.disposed.push(command)
    };
  }
}

function createUseCases(calls: string[]): CommandUseCases {
  return {
    newTerminal: () => {
      calls.push('newTerminal');
      return Promise.resolve({ handled: true, message: 'new terminal' });
    },
    newTerminalFromPreset: (presetId: string) => {
      calls.push(`newTerminalFromPreset:${presetId}`);
      return Promise.resolve({ handled: true });
    },
    repeatLastTerminal: () => {
      calls.push('repeatLastTerminal');
      return Promise.resolve({ handled: true });
    },
    manageFavorites: () => {
      calls.push('manageFavorites');
      return Promise.resolve({ handled: true });
    },
    importPresets: () => {
      calls.push('importPresets');
      return Promise.resolve({ handled: true });
    },
    exportPresets: () => {
      calls.push('exportPresets');
      return Promise.resolve({ handled: true });
    },
    openSettings: () => {
      calls.push('openSettings');
      return Promise.resolve({ handled: true });
    },
    validatePresets: () => {
      calls.push('validatePresets');
      return Promise.resolve({ handled: true });
    }
  };
}

describe('command metadata', () => {
  it('keeps metadata and contributions aligned with domain command IDs', () => {
    expect(COMMAND_METADATA.map((command) => command.id)).toEqual([...TERMIFY_COMMAND_IDS]);
    expect(COMMAND_CONTRIBUTIONS.map((command) => command.id)).toEqual([...TERMIFY_COMMAND_IDS]);
  });
});

describe('command registration', () => {
  it('registers and disposes every documented command', () => {
    const api = new RecordingRegistrationApi();
    const router = new CommandRouter(
      createUseCases([]),
      new RecordingLogger(),
      new RecordingTelemetry()
    );

    const disposable = registerTermifyCommands(api, router);
    disposable.dispose();

    expect(api.registered).toEqual([...TERMIFY_COMMAND_IDS]);
    expect(api.disposed).toEqual([...TERMIFY_COMMAND_IDS].reverse());
  });
});

describe('command router', () => {
  it.each([...TERMIFY_COMMAND_IDS].filter((id) => id !== 'termify.newTerminalFromPreset'))(
    'dispatches %s to its use case',
    async (commandId) => {
      const calls: string[] = [];
      const logger = new RecordingLogger();
      const telemetry = new RecordingTelemetry();
      const router = new CommandRouter(createUseCases(calls), logger, telemetry);

      await router.execute(commandId);

      expect(calls).toHaveLength(1);
      expect(telemetry.events).toEqual([{ name: 'command.executed', properties: { commandId } }]);
    }
  );

  it('dispatches preset-specific commands with a preset ID', async () => {
    const calls: string[] = [];
    const router = new CommandRouter(
      createUseCases(calls),
      new RecordingLogger(),
      new RecordingTelemetry()
    );

    await router.execute('termify.newTerminalFromPreset', ['builtin.git.status']);

    expect(calls).toEqual(['newTerminalFromPreset:builtin.git.status']);
  });

  it('handles missing preset IDs for preset-specific commands without crashing the command host', async () => {
    const errorHandler = new RecordingErrorHandler();
    const router = new CommandRouter(
      createUseCases([]),
      new RecordingLogger(),
      new RecordingTelemetry(),
      errorHandler
    );

    await expect(router.execute('termify.newTerminalFromPreset')).resolves.toBeUndefined();
    expect(errorHandler.errors[0]).toBeInstanceOf(InvalidCommandArgumentError);
  });
});
