import * as vscode from 'vscode';

import { TermifyError, type PresetTransferService } from '../../application';
import type { PresetCollection } from '../../domain/preset';
import { validatePresetCollection } from '../../domain/preset';
import type { PresetRegistrySnapshot } from '../../domain/preset';

const PRESET_FILE_FILTERS: Record<string, string[]> = {
  'Termify preset collections': ['json'],
  JSON: ['json']
};

function snapshotToCollection(snapshot: PresetRegistrySnapshot): PresetCollection {
  return {
    schemaVersion: 1,
    categories: snapshot.categories,
    presets: snapshot.presets
  };
}

function formatValidationIssues(
  issues: readonly { readonly path: string; readonly message: string }[]
): string {
  return issues.map((issue) => `${issue.path}: ${issue.message}`).join('; ');
}

export class VscodePresetTransferService implements PresetTransferService {
  public async importPresets(): Promise<string> {
    const selected = await vscode.window.showOpenDialog({
      title: 'Import Termify Presets',
      canSelectFiles: true,
      canSelectFolders: false,
      canSelectMany: false,
      filters: PRESET_FILE_FILTERS
    });

    const [uri] = selected ?? [];
    if (uri === undefined) {
      return 'Termify preset import cancelled.';
    }

    const bytes = await vscode.workspace.fs.readFile(uri);
    const text = new TextDecoder().decode(bytes);
    let parsed: unknown;
    try {
      parsed = JSON.parse(text) as unknown;
    } catch (error) {
      throw new TermifyError(
        'invalidPreset',
        `Imported preset collection is not valid JSON: ${uri.fsPath}`,
        error
      );
    }

    const result = validatePresetCollection(parsed);
    if (!result.validation.valid || result.collection === undefined) {
      throw new TermifyError(
        'invalidPreset',
        `Imported preset collection is invalid: ${formatValidationIssues(result.validation.issues)}`
      );
    }

    return `Validated ${String(result.collection.presets.length)} imported presets from ${uri.fsPath}.`;
  }

  public async exportPresets(snapshot: PresetRegistrySnapshot): Promise<string> {
    const uri = await vscode.window.showSaveDialog({
      title: 'Export Termify Presets',
      defaultUri: vscode.Uri.file('termify-presets.json'),
      filters: PRESET_FILE_FILTERS
    });

    if (uri === undefined) {
      return 'Termify preset export cancelled.';
    }

    const encoded = new TextEncoder().encode(
      `${JSON.stringify(snapshotToCollection(snapshot), null, 2)}\n`
    );
    await vscode.workspace.fs.writeFile(uri, encoded);
    return `Exported ${String(snapshot.presets.length)} presets to ${uri.fsPath}.`;
  }
}
