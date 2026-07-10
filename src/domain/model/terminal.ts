export type TerminalLocation = 'panel' | 'editor' | { readonly splitActiveTerminal: boolean };

export interface TerminalLaunchSpec {
  readonly name: string;
  readonly cwd?: string;
  readonly shellPath?: string;
  readonly shellArgs?: readonly string[];
  readonly location?: TerminalLocation;
  readonly isTransient?: boolean;
  readonly hideFromUser?: boolean;
}
