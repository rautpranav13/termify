import type { PresetIconRef, StartupCommandSpec, TerminalPreset } from '../../domain/model';
import { renderShellCommand } from '../../domain/command';
import { validateEnvironment } from '../../domain/validation';
import type { DefaultTerminalLocation } from '../configuration';
import { TermifyError } from '../../application';

export interface TerminalStartupPlan {
  readonly mode: 'none' | 'sendText' | 'shellIntegration';
  readonly commandLine?: string;
  readonly executable?: string;
  readonly args?: readonly string[];
}

export interface TerminalLaunchPlan {
  readonly presetId: string;
  readonly name: string;
  readonly cwd?: string;
  readonly shellPath?: string;
  readonly shellArgs?: readonly string[];
  readonly env?: Readonly<Record<string, string | null>>;
  readonly hideFromUser: boolean;
  readonly isTransient: boolean;
  readonly location: DefaultTerminalLocation;
  readonly icon: PresetIconRef;
  readonly colorId: string;
  readonly startup: TerminalStartupPlan;
}

function buildStartupPlan(startup: StartupCommandSpec | undefined): TerminalStartupPlan {
  if (startup === undefined || startup.mode === 'none') {
    return { mode: 'none' };
  }

  return {
    mode: startup.mode,
    ...(startup.commandLine === undefined
      ? startup.executable === undefined
        ? {}
        : { commandLine: renderShellCommand(startup.executable, startup.args ?? []) }
      : { commandLine: startup.commandLine }),
    ...(startup.executable === undefined ? {} : { executable: startup.executable }),
    ...(startup.args === undefined ? {} : { args: startup.args })
  };
}

export function createTerminalLaunchPlan(
  preset: TerminalPreset,
  defaultLocation: DefaultTerminalLocation
): TerminalLaunchPlan {
  const envValidation = validateEnvironment(preset.env);
  if (!envValidation.valid) {
    throw new TermifyError('invalidPreset', `Invalid environment for preset ${preset.id}.`);
  }

  return {
    presetId: preset.id,
    name: preset.terminal.name,
    ...(preset.terminal.cwd === undefined ? {} : { cwd: preset.terminal.cwd }),
    ...(preset.terminal.shellPath === undefined ? {} : { shellPath: preset.terminal.shellPath }),
    ...(preset.terminal.shellArgs === undefined ? {} : { shellArgs: preset.terminal.shellArgs }),
    ...(preset.env === undefined ? {} : { env: preset.env }),
    hideFromUser: preset.terminal.hideFromUser ?? false,
    isTransient: preset.terminal.isTransient ?? false,
    location: defaultLocation,
    icon: preset.icon,
    colorId: preset.color.id,
    startup: buildStartupPlan(preset.startup)
  };
}
