import {
  InvalidCommandArgumentError,
  NoopErrorHandler,
  type CommandUseCases,
  type ErrorHandler,
  type Logger,
  type TelemetryService
} from '../../application';
import type { TermifyCommandId } from '../../domain/command';

export class CommandRouter {
  public constructor(
    private readonly useCases: CommandUseCases,
    private readonly logger: Logger,
    private readonly telemetry: TelemetryService,
    private readonly errorHandler: ErrorHandler = new NoopErrorHandler()
  ) {}

  public async execute(commandId: TermifyCommandId, args: readonly unknown[] = []): Promise<void> {
    this.telemetry.recordEvent('command.executed', { commandId });

    try {
      const result = await this.dispatch(commandId, args);
      if (result.message !== undefined) {
        this.logger.info(result.message);
      }
    } catch (error) {
      this.logger.error(`Command failed: ${commandId}`, error);
      this.errorHandler.handle(error);
    }
  }

  private dispatch(commandId: TermifyCommandId, args: readonly unknown[]) {
    switch (commandId) {
      case 'termify.newTerminal':
        return this.useCases.newTerminal();
      case 'termify.newTerminalFromPreset':
        return this.useCases.newTerminalFromPreset(this.readPresetIdArgument(args));
      case 'termify.repeatLastTerminal':
        return this.useCases.repeatLastTerminal();
      case 'termify.manageFavorites':
        return this.useCases.manageFavorites();
      case 'termify.importPresets':
        return this.useCases.importPresets();
      case 'termify.exportPresets':
        return this.useCases.exportPresets();
      case 'termify.openSettings':
        return this.useCases.openSettings();
      case 'termify.validatePresets':
        return this.useCases.validatePresets();
    }
  }

  private readPresetIdArgument(args: readonly unknown[]): string {
    const [presetId] = args;
    if (typeof presetId !== 'string' || presetId.trim().length === 0) {
      throw new InvalidCommandArgumentError('Expected a non-empty preset ID argument.');
    }

    return presetId;
  }
}
