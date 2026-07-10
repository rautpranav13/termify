import * as vscode from 'vscode';

import type { SettingsService } from '../../application';

const TERMIFY_SETTINGS_QUERY = '@ext:rautpranav.termify';

export class VscodeSettingsService implements SettingsService {
  public async openTermifySettings(): Promise<void> {
    await vscode.commands.executeCommand('workbench.action.openSettings', TERMIFY_SETTINGS_QUERY);
  }
}
