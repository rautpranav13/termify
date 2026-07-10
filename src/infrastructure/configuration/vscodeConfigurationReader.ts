import * as vscode from 'vscode';

import { CONFIGURATION_KEYS } from './configurationKeys';
import type { RawTermifyConfiguration } from './configurationModel';

export class VscodeConfigurationReader {
  public read(): RawTermifyConfiguration {
    const config = vscode.workspace.getConfiguration();

    return {
      enabled: config.get(CONFIGURATION_KEYS.enabled),
      iconMode: config.get(CONFIGURATION_KEYS.iconMode),
      startupCommandPolicy: config.get(CONFIGURATION_KEYS.startupCommandPolicy),
      defaultTerminalLocation: config.get(CONFIGURATION_KEYS.defaultTerminalLocation),
      showRecent: config.get(CONFIGURATION_KEYS.showRecent),
      workspacePresetsEnabled: config.get(CONFIGURATION_KEYS.workspacePresetsEnabled),
      projectPresetFiles: config.get(CONFIGURATION_KEYS.projectPresetFiles)
    };
  }
}
