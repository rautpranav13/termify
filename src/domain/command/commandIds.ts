export const TERMIFY_COMMAND_IDS = [
  'termify.newTerminal',
  'termify.newTerminalFromPreset',
  'termify.repeatLastTerminal',
  'termify.manageFavorites',
  'termify.importPresets',
  'termify.exportPresets',
  'termify.openSettings',
  'termify.validatePresets'
] as const;

export type TermifyCommandId = (typeof TERMIFY_COMMAND_IDS)[number];
