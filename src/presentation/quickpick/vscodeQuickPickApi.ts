import * as vscode from 'vscode';

import type { FavoritePickItem, PresetPickItem } from './quickPickTypes';
import type { QuickPickApi } from './presetPicker';

interface VscodePresetPickItem extends vscode.QuickPickItem {
  readonly preset: PresetPickItem;
}

type VscodePresetPickerEntry = VscodePresetPickItem | vscode.QuickPickItem;

const SECTION_LABELS: Readonly<Record<NonNullable<PresetPickItem['section']>, string>> = {
  favorites: 'Favorites',
  recent: 'Recent',
  all: 'All Presets'
};

export class VscodeQuickPickApi implements QuickPickApi {
  public async showPresetPicker(
    items: readonly PresetPickItem[]
  ): Promise<PresetPickItem | undefined> {
    const vscodeItems: readonly VscodePresetPickerEntry[] = this.createEntries(items);

    const selected = await vscode.window.showQuickPick(vscodeItems, {
      title: 'Select Terminal Type',
      placeHolder: 'Search terminal presets',
      matchOnDescription: true,
      matchOnDetail: true,
      ignoreFocusOut: false
    });

    return isPresetItem(selected) ? selected.preset : undefined;
  }

  public async showFavoritePicker(
    items: readonly FavoritePickItem[]
  ): Promise<FavoritePickItem | undefined> {
    const vscodeItems: readonly VscodeFavoritePickItem[] = this.createFavoriteEntries(items);
    const selected = await vscode.window.showQuickPick(vscodeItems, {
      title: 'Manage Favorites',
      placeHolder: 'Add, remove, or reorder favorite terminal presets',
      matchOnDescription: true,
      matchOnDetail: true,
      ignoreFocusOut: false
    });

    return selected?.favorite;
  }

  private createEntries(items: readonly PresetPickItem[]): readonly VscodePresetPickerEntry[] {
    const entries: VscodePresetPickerEntry[] = [];
    let currentSection: PresetPickItem['section'];

    for (const item of items) {
      if (item.section !== currentSection) {
        currentSection = item.section;
        if (currentSection !== undefined) {
          entries.push({
            label: SECTION_LABELS[currentSection],
            kind: vscode.QuickPickItemKind.Separator
          });
        }
      }

      entries.push({
        label: item.label,
        ...(item.description === undefined ? {} : { description: item.description }),
        ...(item.detail === undefined ? {} : { detail: item.detail }),
        iconPath: new vscode.ThemeIcon(item.iconId, new vscode.ThemeColor(item.colorId)),
        preset: item
      });
    }

    return entries;
  }

  private createFavoriteEntries(
    items: readonly FavoritePickItem[]
  ): readonly VscodeFavoritePickItem[] {
    return items.map((item) => ({
      label: item.label,
      ...(item.description === undefined ? {} : { description: item.description }),
      ...(item.detail === undefined ? {} : { detail: item.detail }),
      iconPath: new vscode.ThemeIcon(
        resolveFavoriteActionIcon(item),
        new vscode.ThemeColor(item.colorId)
      ),
      favorite: item
    }));
  }
}

function isPresetItem(item: VscodePresetPickerEntry | undefined): item is VscodePresetPickItem {
  return item !== undefined && 'preset' in item;
}

interface VscodeFavoritePickItem extends vscode.QuickPickItem {
  readonly favorite: FavoritePickItem;
}

function resolveFavoriteActionIcon(item: FavoritePickItem): string {
  switch (item.action) {
    case 'add':
      return 'star-add';
    case 'remove':
      return 'star-delete';
    case 'moveUp':
      return 'arrow-up';
    case 'moveDown':
      return 'arrow-down';
  }
}
