import type { PresetRegistry } from '../../domain/preset';
import type { ConfigService, FavoriteService, RecentService } from '../../application';
import type { TermifyConfiguration } from '../../infrastructure/configuration';
import { PresetQuickPickPresenter } from './presetQuickPickPresenter';
import type { FavoritePickItem, PresetPickItem } from './quickPickTypes';

export interface QuickPickApi {
  showPresetPicker(items: readonly PresetPickItem[]): Promise<PresetPickItem | undefined>;
  showFavoritePicker(items: readonly FavoritePickItem[]): Promise<FavoritePickItem | undefined>;
}

export class PresetPicker {
  private readonly presenter = new PresetQuickPickPresenter();

  public constructor(
    private readonly presetRegistry: PresetRegistry,
    private readonly configService: ConfigService<TermifyConfiguration>,
    private readonly recentService: RecentService,
    private readonly favoriteService: FavoriteService,
    private readonly quickPickApi: QuickPickApi
  ) {}

  public async pickPreset(): Promise<PresetPickItem | undefined> {
    const snapshot = await this.presetRegistry.loadSnapshot();
    const config = this.configService.getSnapshot();
    const items = this.presenter.createItems(snapshot, {
      favoritePresetIds: this.favoriteService.getFavoritePresetIds(),
      recentPresetIds: this.recentService.getRecentPresetIds(),
      showRecent: config.showRecent
    });

    return this.quickPickApi.showPresetPicker(items);
  }

  public async pickFavoriteAction(): Promise<FavoritePickItem | undefined> {
    const snapshot = await this.presetRegistry.loadSnapshot();
    const favoritePresetIds = this.favoriteService.getFavoritePresetIds();
    const items = this.presenter.createFavoriteItems(snapshot, {
      favoritePresetIds,
      recentPresetIds: this.recentService.getRecentPresetIds(),
      showRecent: this.configService.getSnapshot().showRecent
    });

    return this.quickPickApi.showFavoritePicker(items);
  }
}
