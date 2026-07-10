export const ICON_MODES = ['auto', 'devicon', 'codicon', 'none'] as const;
export const STARTUP_COMMAND_POLICIES = ['never', 'confirmWorkspace', 'always'] as const;
export const DEFAULT_TERMINAL_LOCATIONS = ['panel', 'editor'] as const;

export type IconMode = (typeof ICON_MODES)[number];
export type StartupCommandPolicy = (typeof STARTUP_COMMAND_POLICIES)[number];
export type DefaultTerminalLocation = (typeof DEFAULT_TERMINAL_LOCATIONS)[number];

export interface TermifyConfiguration {
  readonly enabled: boolean;
  readonly iconMode: IconMode;
  readonly startupCommandPolicy: StartupCommandPolicy;
  readonly defaultTerminalLocation: DefaultTerminalLocation;
  readonly showRecent: boolean;
  readonly workspacePresetsEnabled: boolean;
  readonly projectPresetFiles: readonly string[];
}

export type RawConfigurationValue = boolean | string | readonly string[] | undefined;

export interface RawTermifyConfiguration {
  readonly enabled?: unknown;
  readonly iconMode?: unknown;
  readonly startupCommandPolicy?: unknown;
  readonly defaultTerminalLocation?: unknown;
  readonly showRecent?: unknown;
  readonly workspacePresetsEnabled?: unknown;
  readonly projectPresetFiles?: unknown;
}

export interface SerializedTermifyConfiguration {
  readonly schemaVersion: 1;
  readonly configuration: TermifyConfiguration;
}
