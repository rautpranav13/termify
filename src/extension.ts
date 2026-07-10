import type { ExtensionContext } from 'vscode';

import { NoopLogger } from './infrastructure/logging';
import { TermifyExtensionLifecycle } from './infrastructure/vscode/vscode';

export function activate(context: ExtensionContext): void {
  new TermifyExtensionLifecycle(context, new NoopLogger()).activate();
}

export function deactivate(): void {
  return;
}
