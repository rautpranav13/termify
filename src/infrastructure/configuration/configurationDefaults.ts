import type { TermifyConfiguration } from './configurationModel';

export const DEFAULT_PROJECT_PRESET_FILES = ['.vscode/termify.presets.json'] as const;

export const DEFAULT_TERMIFY_CONFIGURATION: TermifyConfiguration = {
  enabled: true,
  iconMode: 'auto',
  startupCommandPolicy: 'confirmWorkspace',
  defaultTerminalLocation: 'panel',
  showRecent: true,
  workspacePresetsEnabled: true,
  projectPresetFiles: DEFAULT_PROJECT_PRESET_FILES
};
