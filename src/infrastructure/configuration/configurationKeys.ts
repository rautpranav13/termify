export const CONFIGURATION_KEYS = {
  enabled: 'termify.enabled',
  iconMode: 'termify.iconMode',
  startupCommandPolicy: 'termify.startupCommandPolicy',
  defaultTerminalLocation: 'termify.defaultTerminalLocation',
  showRecent: 'termify.showRecent',
  workspacePresetsEnabled: 'termify.workspacePresets.enabled',
  projectPresetFiles: 'termify.projectPresetFiles'
} as const;

export type ConfigurationKey = (typeof CONFIGURATION_KEYS)[keyof typeof CONFIGURATION_KEYS];
