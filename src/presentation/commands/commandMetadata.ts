import type { TermifyCommandId } from '../../domain/command';

export interface CommandMetadata {
  readonly id: TermifyCommandId;
  readonly title: string;
  readonly acceptsArguments: boolean;
}

export const COMMAND_METADATA: readonly CommandMetadata[] = [
  {
    id: 'termify.newTerminal',
    title: 'New Terminal',
    acceptsArguments: false
  },
  {
    id: 'termify.newTerminalFromPreset',
    title: 'New Terminal From Preset',
    acceptsArguments: true
  },
  {
    id: 'termify.repeatLastTerminal',
    title: 'Repeat Last Terminal',
    acceptsArguments: false
  },
  {
    id: 'termify.manageFavorites',
    title: 'Manage Favorites',
    acceptsArguments: false
  },
  {
    id: 'termify.importPresets',
    title: 'Import Presets',
    acceptsArguments: false
  },
  {
    id: 'termify.exportPresets',
    title: 'Export Presets',
    acceptsArguments: false
  },
  {
    id: 'termify.openSettings',
    title: 'Open Settings',
    acceptsArguments: false
  },
  {
    id: 'termify.validatePresets',
    title: 'Validate Presets',
    acceptsArguments: false
  }
];
