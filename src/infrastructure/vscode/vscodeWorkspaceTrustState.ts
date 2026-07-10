import * as vscode from 'vscode';

import type { WorkspaceTrustState } from '../../domain/trust';

export class VscodeWorkspaceTrustState implements WorkspaceTrustState {
  public get isTrusted(): boolean {
    return vscode.workspace.isTrusted;
  }
}
