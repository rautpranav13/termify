import * as vscode from 'vscode';

import { normalizeError, type ErrorHandler, type Logger } from '../../application';

export class VscodeErrorHandler implements ErrorHandler {
  public constructor(private readonly logger: Logger) {}

  public handle(error: unknown): void {
    const normalized = normalizeError(error);
    this.logger.error(normalized.message, normalized.cause);
    void vscode.window.showErrorMessage(normalized.message);
  }
}
