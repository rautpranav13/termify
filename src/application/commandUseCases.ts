export interface CommandExecutionResult {
  readonly handled: boolean;
  readonly message?: string;
}

export interface CommandUseCases {
  newTerminal(): Promise<CommandExecutionResult>;
  newTerminalFromPreset(presetId: string): Promise<CommandExecutionResult>;
  repeatLastTerminal(): Promise<CommandExecutionResult>;
  manageFavorites(): Promise<CommandExecutionResult>;
  importPresets(): Promise<CommandExecutionResult>;
  exportPresets(): Promise<CommandExecutionResult>;
  openSettings(): Promise<CommandExecutionResult>;
  validatePresets(): Promise<CommandExecutionResult>;
}
