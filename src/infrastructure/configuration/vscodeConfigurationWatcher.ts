import * as vscode from 'vscode';

import { CONFIGURATION_KEYS } from './configurationKeys';
import type { TermifyConfigurationService } from './configurationService';

const WATCHED_CONFIGURATION_KEYS = Object.values(CONFIGURATION_KEYS);

export class VscodeConfigurationWatcher implements vscode.Disposable {
  private readonly disposable: vscode.Disposable;

  public constructor(configurationService: TermifyConfigurationService) {
    this.disposable = vscode.workspace.onDidChangeConfiguration((event) => {
      if (WATCHED_CONFIGURATION_KEYS.some((key) => event.affectsConfiguration(key))) {
        configurationService.reload();
      }
    });
  }

  public dispose(): void {
    this.disposable.dispose();
  }
}
