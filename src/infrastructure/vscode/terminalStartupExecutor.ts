import type { Logger } from '../../application';
import { renderShellCommand } from '../../domain/command';
import type { TerminalStartupPlan } from './terminalLaunchPlan';

export interface StartupTerminal {
  readonly name: string;
  show(): void;
  sendText(text: string, addNewLine?: boolean): void;
}

function commandLineFromStartup(startup: TerminalStartupPlan): string | undefined {
  if (startup.commandLine !== undefined) {
    return startup.commandLine;
  }

  if (startup.executable === undefined) {
    return undefined;
  }

  return renderShellCommand(startup.executable, startup.args ?? []);
}

export class TerminalStartupExecutor {
  public constructor(private readonly logger: Logger) {}

  public execute(terminal: StartupTerminal, startup: TerminalStartupPlan): void {
    terminal.show();
    if (startup.mode === 'none') {
      return;
    }

    const commandLine = commandLineFromStartup(startup);
    if (commandLine === undefined) {
      this.logger.warn(`No startup command was available for terminal ${terminal.name}.`);
      return;
    }

    terminal.sendText(commandLine, false);
  }
}
