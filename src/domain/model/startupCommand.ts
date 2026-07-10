import type { SupportedOperatingSystem } from './platform';

export const STARTUP_COMMAND_MODES = ['none', 'sendText', 'shellIntegration'] as const;
export const STARTUP_CONFIRMATION_POLICIES = ['never', 'workspace', 'always'] as const;

export type StartupCommandMode = (typeof STARTUP_COMMAND_MODES)[number];
export type StartupConfirmationPolicy = (typeof STARTUP_CONFIRMATION_POLICIES)[number];

export interface StartupCommandSpec {
  readonly mode: StartupCommandMode;
  readonly commandLine?: string;
  readonly executable?: string;
  readonly args?: readonly string[];
  readonly confirm?: StartupConfirmationPolicy;
  readonly os?: Partial<Record<SupportedOperatingSystem, StartupCommandSpec>>;
  readonly shell?: Readonly<Record<string, StartupCommandSpec>>;
}
