import type { FavoriteService, RecentService } from '../../application';

const DEFAULT_RECENT_LIMIT = 10;

export class InMemoryRecentService implements RecentService {
  private readonly presetIds: string[];

  public constructor(
    presetIds: readonly string[] = [],
    private readonly limit = DEFAULT_RECENT_LIMIT
  ) {
    this.presetIds = [...presetIds];
  }

  public getRecentPresetIds(): readonly string[] {
    return this.presetIds;
  }

  public addRecentPresetId(presetId: string): void {
    const existingIndex = this.presetIds.indexOf(presetId);
    if (existingIndex >= 0) {
      this.presetIds.splice(existingIndex, 1);
    }

    this.presetIds.unshift(presetId);
    this.presetIds.splice(this.limit);
  }
}

export class InMemoryFavoriteService implements FavoriteService {
  private readonly presetIds: string[];

  public constructor(presetIds: readonly string[] = []) {
    this.presetIds = [...presetIds];
  }

  public getFavoritePresetIds(): readonly string[] {
    return this.presetIds;
  }

  public toggleFavoritePresetId(presetId: string): boolean {
    const existingIndex = this.presetIds.indexOf(presetId);
    if (existingIndex >= 0) {
      this.presetIds.splice(existingIndex, 1);
      return false;
    }

    this.presetIds.unshift(presetId);
    return true;
  }

  public moveFavoritePresetId(presetId: string, direction: 'up' | 'down'): boolean {
    const existingIndex = this.presetIds.indexOf(presetId);
    if (existingIndex < 0) {
      return false;
    }

    const targetIndex = direction === 'up' ? existingIndex - 1 : existingIndex + 1;
    if (targetIndex < 0 || targetIndex >= this.presetIds.length) {
      return false;
    }

    const [preset] = this.presetIds.splice(existingIndex, 1);
    if (preset === undefined) {
      return false;
    }

    this.presetIds.splice(targetIndex, 0, preset);
    return true;
  }
}
