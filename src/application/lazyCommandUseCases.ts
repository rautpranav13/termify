import type { CommandExecutionResult, CommandUseCases } from './commandUseCases';

export type CommandUseCasesFactory = () => CommandUseCases;

export class LazyCommandUseCases implements CommandUseCases {
  private instance: CommandUseCases | undefined;

  public constructor(private readonly factory: CommandUseCasesFactory) {}

  public newTerminal(): Promise<CommandExecutionResult> {
    return this.getInstance().newTerminal();
  }

  public newTerminalFromPreset(presetId: string): Promise<CommandExecutionResult> {
    return this.getInstance().newTerminalFromPreset(presetId);
  }

  public repeatLastTerminal(): Promise<CommandExecutionResult> {
    return this.getInstance().repeatLastTerminal();
  }

  public manageFavorites(): Promise<CommandExecutionResult> {
    return this.getInstance().manageFavorites();
  }

  public importPresets(): Promise<CommandExecutionResult> {
    return this.getInstance().importPresets();
  }

  public exportPresets(): Promise<CommandExecutionResult> {
    return this.getInstance().exportPresets();
  }

  public openSettings(): Promise<CommandExecutionResult> {
    return this.getInstance().openSettings();
  }

  public validatePresets(): Promise<CommandExecutionResult> {
    return this.getInstance().validatePresets();
  }

  private getInstance(): CommandUseCases {
    this.instance ??= this.factory();
    return this.instance;
  }
}
