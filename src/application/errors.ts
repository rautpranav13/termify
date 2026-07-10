export const TERMIFY_ERROR_CODES = [
  'invalidPreset',
  'unsafeCommand',
  'missingShell',
  'missingIcon',
  'terminalCreationFailed',
  'startupCommandFailed',
  'invalidCommandArgument',
  'unknownPreset'
] as const;

export type TermifyErrorCode = (typeof TERMIFY_ERROR_CODES)[number];

export class TermifyError extends Error {
  public constructor(
    public readonly code: TermifyErrorCode,
    message: string,
    public override readonly cause?: unknown
  ) {
    super(message);
    this.name = 'TermifyError';
  }
}

export class InvalidCommandArgumentError extends TermifyError {
  public constructor(message: string) {
    super('invalidCommandArgument', message);
    this.name = 'InvalidCommandArgumentError';
  }
}

export class UnknownPresetError extends TermifyError {
  public constructor(presetId: string) {
    super('unknownPreset', `Unknown terminal preset: ${presetId}`);
    this.name = 'UnknownPresetError';
  }
}

export class TerminalCreationError extends TermifyError {
  public constructor(message: string, cause: unknown) {
    super('terminalCreationFailed', message, cause);
    this.name = 'TerminalCreationError';
  }
}

export interface ErrorHandler {
  handle(error: unknown): void;
}

export function normalizeError(error: unknown): TermifyError {
  if (error instanceof TermifyError) {
    return error;
  }

  if (error instanceof Error) {
    return new TermifyError('terminalCreationFailed', error.message, error);
  }

  return new TermifyError('terminalCreationFailed', 'Unexpected Termify error.', error);
}

export class NoopErrorHandler implements ErrorHandler {
  public handle(): void {
    return;
  }
}
