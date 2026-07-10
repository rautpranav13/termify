import * as vscode from 'vscode';

import type { PresetIconRef } from '../../domain/model';
import type { TerminalLaunchPlan, TerminalStartupPlan } from './terminalLaunchPlan';

export interface CreatedTerminal {
  readonly terminal: vscode.Terminal;
  readonly startup: TerminalStartupPlan;
}

function resolveThemeIcon(icon: PresetIconRef): vscode.ThemeIcon {
  if (icon.kind === 'emoji' || icon.kind === 'image') {
    return new vscode.ThemeIcon(icon.fallback);
  }

  return new vscode.ThemeIcon(icon.id);
}

function resolveLocation(location: TerminalLaunchPlan['location']): vscode.TerminalLocation {
  switch (location) {
    case 'editor':
      return vscode.TerminalLocation.Editor;
    case 'panel':
      return vscode.TerminalLocation.Panel;
  }
}

export class TerminalFactory {
  public createTerminal(plan: TerminalLaunchPlan): CreatedTerminal {
    const options: vscode.TerminalOptions = {
      name: plan.name,
      iconPath: resolveThemeIcon(plan.icon),
      color: new vscode.ThemeColor(plan.colorId),
      hideFromUser: plan.hideFromUser,
      isTransient: plan.isTransient,
      location: resolveLocation(plan.location),
      ...(plan.cwd === undefined ? {} : { cwd: plan.cwd }),
      ...(plan.shellPath === undefined ? {} : { shellPath: plan.shellPath }),
      ...(plan.shellArgs === undefined ? {} : { shellArgs: [...plan.shellArgs] }),
      ...(plan.env === undefined ? {} : { env: { ...plan.env } })
    };

    return {
      terminal: vscode.window.createTerminal(options),
      startup: plan.startup
    };
  }
}
