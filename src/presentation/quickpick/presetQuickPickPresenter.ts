import type { PresetCategory, TerminalPreset } from '../../domain/model';
import type { PresetRegistrySnapshot } from '../../domain/preset';
import type { FavoritePickItem, PresetPickItem } from './quickPickTypes';

export interface QuickPickRankingContext {
  readonly favoritePresetIds: readonly string[];
  readonly recentPresetIds: readonly string[];
  readonly showRecent: boolean;
}

interface RankedPreset {
  readonly preset: TerminalPreset;
  readonly category: PresetCategory | undefined;
  readonly recentRank: number;
}

function rankPreset(
  preset: TerminalPreset,
  categoriesById: ReadonlyMap<string, PresetCategory>,
  context: QuickPickRankingContext
): RankedPreset {
  return {
    preset,
    category: categoriesById.get(preset.categoryId),
    recentRank: context.recentPresetIds.indexOf(preset.id)
  };
}

function compareRankedPreset(left: RankedPreset, right: RankedPreset): number {
  const leftRecent = left.recentRank >= 0 ? left.recentRank : Number.MAX_SAFE_INTEGER;
  const rightRecent = right.recentRank >= 0 ? right.recentRank : Number.MAX_SAFE_INTEGER;
  if (leftRecent !== rightRecent) {
    return leftRecent - rightRecent;
  }

  const leftCategory = left.category?.sortOrder ?? Number.MAX_SAFE_INTEGER;
  const rightCategory = right.category?.sortOrder ?? Number.MAX_SAFE_INTEGER;
  if (leftCategory !== rightCategory) {
    return leftCategory - rightCategory;
  }

  return left.preset.label.localeCompare(right.preset.label);
}

function compareFavoritePreset(
  favoritePresetIds: readonly string[]
): (left: RankedPreset, right: RankedPreset) => number {
  return (left, right) => {
    const leftFavorite = favoritePresetIds.indexOf(left.preset.id);
    const rightFavorite = favoritePresetIds.indexOf(right.preset.id);
    return leftFavorite - rightFavorite;
  };
}

function formatDescription(
  preset: TerminalPreset,
  category: PresetCategory | undefined
): string | undefined {
  const parts = [category?.label, preset.description].filter(
    (part): part is string => part !== undefined
  );
  return parts.length === 0 ? undefined : parts.join(' - ');
}

function formatDetail(preset: TerminalPreset): string | undefined {
  const command =
    preset.startup?.mode === 'none'
      ? undefined
      : (preset.startup?.commandLine ??
        (preset.startup?.executable === undefined
          ? undefined
          : [preset.startup.executable, ...(preset.startup.args ?? [])].join(' ')));
  const cwd = preset.terminal.cwd;
  const parts = [
    command === undefined ? undefined : `Command: ${command}`,
    cwd === undefined ? undefined : `CWD: ${cwd}`
  ].filter((part): part is string => part !== undefined);
  return parts.length === 0 ? preset.detail : parts.join(' | ');
}

export class PresetQuickPickPresenter {
  public createItems(
    snapshot: PresetRegistrySnapshot,
    context: QuickPickRankingContext
  ): readonly PresetPickItem[] {
    const categoriesById = new Map(snapshot.categories.map((category) => [category.id, category]));
    const visible = snapshot.presets
      .filter((preset) => preset.visibility !== 'hidden')
      .map((preset) => rankPreset(preset, categoriesById, context));
    const favoriteIds = new Set(context.favoritePresetIds);
    const recentIds = new Set(context.recentPresetIds);
    const favorites = visible
      .filter((ranked) => favoriteIds.has(ranked.preset.id))
      .sort(compareFavoritePreset(context.favoritePresetIds))
      .map((ranked) => this.createItem(ranked, 'favorites'));
    const recents =
      context.showRecent && context.recentPresetIds.length > 0
        ? visible
            .filter(
              (ranked) => recentIds.has(ranked.preset.id) && !favoriteIds.has(ranked.preset.id)
            )
            .sort((left, right) => left.recentRank - right.recentRank)
            .map((ranked) => this.createItem(ranked, 'recent'))
        : [];
    const all = visible.sort(compareRankedPreset).map((ranked) => this.createItem(ranked, 'all'));

    return [...favorites, ...recents, ...all];
  }

  public createFavoriteItems(
    snapshot: PresetRegistrySnapshot,
    context: QuickPickRankingContext
  ): readonly FavoritePickItem[] {
    const categoriesById = new Map(snapshot.categories.map((category) => [category.id, category]));
    const visible = snapshot.presets
      .filter((preset) => preset.visibility !== 'hidden')
      .map((preset) => rankPreset(preset, categoriesById, context));
    const favoriteIds = new Set(context.favoritePresetIds);
    const favorites = visible
      .filter((ranked) => favoriteIds.has(ranked.preset.id))
      .sort(compareFavoritePreset(context.favoritePresetIds));
    const available = visible
      .filter((ranked) => !favoriteIds.has(ranked.preset.id))
      .sort(compareRankedPreset);

    return [
      ...favorites.flatMap((ranked) => this.createFavoriteManagementItems(ranked)),
      ...available.map((ranked) => ({
        ...this.createItem(ranked, 'all'),
        action: 'add' as const,
        description: 'Add to Favorites'
      }))
    ];
  }

  private createItem(
    ranked: RankedPreset,
    section: NonNullable<PresetPickItem['section']>
  ): PresetPickItem {
    const description = formatDescription(ranked.preset, ranked.category);
    const detail = formatDetail(ranked.preset);
    return {
      presetId: ranked.preset.id,
      label: ranked.preset.label,
      iconId:
        ranked.preset.icon.kind === 'emoji' || ranked.preset.icon.kind === 'image'
          ? ranked.preset.icon.fallback
          : ranked.preset.icon.id,
      colorId: ranked.preset.color.id,
      section,
      ...(description === undefined ? {} : { description }),
      ...(detail === undefined ? {} : { detail })
    };
  }

  private createFavoriteManagementItems(ranked: RankedPreset): readonly FavoritePickItem[] {
    const base = this.createItem(ranked, 'favorites');
    return [
      {
        ...base,
        label: `Remove ${base.label}`,
        action: 'remove',
        description: 'Remove from Favorites'
      },
      {
        ...base,
        label: `Move ${base.label} Up`,
        action: 'moveUp',
        description: 'Move favorite up'
      },
      {
        ...base,
        label: `Move ${base.label} Down`,
        action: 'moveDown',
        description: 'Move favorite down'
      }
    ];
  }
}
