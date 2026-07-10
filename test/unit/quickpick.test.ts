import { describe, expect, it } from 'vitest';

import type {
  ConfigService,
  FavoriteService,
  Logger,
  PresetTransferService,
  RecentService,
  SettingsService
} from '../../src/application';
import { QuickPickCommandUseCases } from '../../src/application';
import type { TerminalLauncher } from '../../src/application';
import { createBuiltinPresetRegistry } from '../../src/generated';
import {
  DEFAULT_TERMIFY_CONFIGURATION,
  type TermifyConfiguration
} from '../../src/infrastructure/configuration';
import {
  PresetPicker,
  PresetQuickPickPresenter,
  type QuickPickApi
} from '../../src/presentation/quickpick';
import type { FavoritePickItem, PresetPickItem } from '../../src/presentation/quickpick';

class StaticConfigService implements ConfigService<TermifyConfiguration> {
  public getSnapshot(): TermifyConfiguration {
    return DEFAULT_TERMIFY_CONFIGURATION;
  }
}

class StaticRecentService implements RecentService {
  private readonly ids: string[];

  public constructor(ids: readonly string[]) {
    this.ids = [...ids];
  }

  public getRecentPresetIds(): readonly string[] {
    return this.ids;
  }

  public addRecentPresetId(presetId: string): void {
    this.ids.unshift(presetId);
  }
}

class StaticFavoriteService implements FavoriteService {
  private readonly ids: string[];

  public constructor(ids: readonly string[] = []) {
    this.ids = [...ids];
  }

  public getFavoritePresetIds(): readonly string[] {
    return this.ids;
  }

  public toggleFavoritePresetId(presetId: string): boolean {
    const index = this.ids.indexOf(presetId);
    if (index >= 0) {
      this.ids.splice(index, 1);
      return false;
    }

    this.ids.unshift(presetId);
    return true;
  }

  public moveFavoritePresetId(presetId: string, direction: 'up' | 'down'): boolean {
    const index = this.ids.indexOf(presetId);
    const target = direction === 'up' ? index - 1 : index + 1;
    if (index < 0 || target < 0 || target >= this.ids.length) {
      return false;
    }

    const [preset] = this.ids.splice(index, 1);
    if (preset === undefined) {
      return false;
    }

    this.ids.splice(target, 0, preset);
    return true;
  }
}

class RecordingPresetTransferService implements PresetTransferService {
  public exportedPresetCount = 0;

  public importPresets(): Promise<string> {
    return Promise.resolve('Imported presets.');
  }

  public exportPresets(snapshot: { readonly presets: readonly unknown[] }): Promise<string> {
    this.exportedPresetCount = snapshot.presets.length;
    return Promise.resolve('Exported presets.');
  }
}

class RecordingSettingsService implements SettingsService {
  public opened = false;

  public openTermifySettings(): Promise<void> {
    this.opened = true;
    return Promise.resolve();
  }
}

class SelectingQuickPickApi implements QuickPickApi {
  public shownItems: readonly PresetPickItem[] = [];
  public shownFavoriteItems: readonly FavoritePickItem[] = [];

  public constructor(
    private readonly selectedIndex: number | undefined,
    private readonly selectedFavoriteIndex: number | undefined = selectedIndex
  ) {}

  public showPresetPicker(items: readonly PresetPickItem[]): Promise<PresetPickItem | undefined> {
    this.shownItems = items;
    return Promise.resolve(
      this.selectedIndex === undefined ? undefined : items[this.selectedIndex]
    );
  }

  public showFavoritePicker(
    items: readonly FavoritePickItem[]
  ): Promise<FavoritePickItem | undefined> {
    this.shownFavoriteItems = items;
    return Promise.resolve(
      this.selectedFavoriteIndex === undefined ? undefined : items[this.selectedFavoriteIndex]
    );
  }
}

class RecordingLogger implements Logger {
  public readonly infos: string[] = [];

  public info(message: string): void {
    this.infos.push(message);
  }

  public warn(): void {
    return;
  }

  public error(): void {
    return;
  }
}

class RecordingTerminalLauncher implements TerminalLauncher {
  public readonly presetIds: string[] = [];

  public launchPreset(presetId: string): Promise<void> {
    this.presetIds.push(presetId);
    return Promise.resolve();
  }
}

describe('preset quick pick presenter', () => {
  it('shows favorites only in the favorites section before recents and all presets', async () => {
    const registry = createBuiltinPresetRegistry();
    const snapshot = await registry.loadSnapshot();
    const presenter = new PresetQuickPickPresenter();

    const items = presenter.createItems(snapshot, {
      favoritePresetIds: ['builtin.docker'],
      recentPresetIds: ['builtin.git.status'],
      showRecent: true
    });

    expect(items[0]?.presetId).toBe('builtin.docker');
    expect(items[0]?.section).toBe('favorites');
    expect(items[0]?.colorId).toBe('termify.color.docker');
    expect(items[1]?.presetId).toBe('builtin.git.status');
    expect(items[1]?.section).toBe('recent');
    expect(items.filter((item) => item.section === 'favorites')).toHaveLength(1);
    expect(items.some((item) => item.detail?.includes('Command: git status'))).toBe(true);
  });

  it('creates favorite management actions for favorite and non-favorite presets', async () => {
    const snapshot = await createBuiltinPresetRegistry().loadSnapshot();
    const presenter = new PresetQuickPickPresenter();

    const items = presenter.createFavoriteItems(snapshot, {
      favoritePresetIds: ['builtin.docker'],
      recentPresetIds: [],
      showRecent: true
    });

    expect(items.slice(0, 3).map((item) => item.action)).toEqual(['remove', 'moveUp', 'moveDown']);
    expect(items.slice(0, 3).every((item) => item.presetId === 'builtin.docker')).toBe(true);
    expect(items.some((item) => item.action === 'add' && item.presetId !== 'builtin.docker')).toBe(
      true
    );
  });
});

describe('preset picker', () => {
  it('shows built-in presets and returns the selected item', async () => {
    const api = new SelectingQuickPickApi(0);
    const picker = new PresetPicker(
      createBuiltinPresetRegistry(),
      new StaticConfigService(),
      new StaticRecentService([]),
      new StaticFavoriteService(),
      api
    );

    const selected = await picker.pickPreset();

    expect(api.shownItems).toHaveLength(25);
    expect(selected).toEqual(api.shownItems[0]);
  });

  it('returns undefined when the picker is cancelled', async () => {
    const api = new SelectingQuickPickApi(undefined);
    const picker = new PresetPicker(
      createBuiltinPresetRegistry(),
      new StaticConfigService(),
      new StaticRecentService([]),
      new StaticFavoriteService(),
      api
    );

    await expect(picker.pickPreset()).resolves.toBeUndefined();
  });
});

describe('quick pick command use cases', () => {
  it('handles terminal selection through the picker', async () => {
    const api = new SelectingQuickPickApi(0);
    const logger = new RecordingLogger();
    const launcher = new RecordingTerminalLauncher();
    const registry = createBuiltinPresetRegistry();
    const recents = new StaticRecentService([]);
    const useCases = new QuickPickCommandUseCases(
      new PresetPicker(
        registry,
        new StaticConfigService(),
        recents,
        new StaticFavoriteService(),
        api
      ),
      logger,
      launcher,
      registry,
      recents,
      new StaticFavoriteService(),
      new RecordingPresetTransferService(),
      new RecordingSettingsService()
    );

    const result = await useCases.newTerminal();

    expect(result.handled).toBe(true);
    expect(result.message).toContain('Selected preset');
    expect(logger.infos[0]).toContain('Selected preset');
    expect(launcher.presetIds).toEqual([api.shownItems[0]?.presetId]);
    expect(recents.getRecentPresetIds()).toEqual([api.shownItems[0]?.presetId]);
  });

  it('handles picker cancellation without throwing', async () => {
    const registry = createBuiltinPresetRegistry();
    const useCases = new QuickPickCommandUseCases(
      new PresetPicker(
        registry,
        new StaticConfigService(),
        new StaticRecentService([]),
        new StaticFavoriteService(),
        new SelectingQuickPickApi(undefined)
      ),
      new RecordingLogger(),
      new RecordingTerminalLauncher(),
      registry,
      new StaticRecentService([]),
      new StaticFavoriteService(),
      new RecordingPresetTransferService(),
      new RecordingSettingsService()
    );

    await expect(useCases.newTerminal()).resolves.toEqual({
      handled: true,
      message: 'Termify terminal selection cancelled.'
    });
  });

  it('repeats the most recent preset', async () => {
    const registry = createBuiltinPresetRegistry();
    const recents = new StaticRecentService(['builtin.git.status']);
    const launcher = new RecordingTerminalLauncher();
    const useCases = new QuickPickCommandUseCases(
      new PresetPicker(
        registry,
        new StaticConfigService(),
        recents,
        new StaticFavoriteService(),
        new SelectingQuickPickApi(undefined)
      ),
      new RecordingLogger(),
      launcher,
      registry,
      recents,
      new StaticFavoriteService(),
      new RecordingPresetTransferService(),
      new RecordingSettingsService()
    );

    await expect(useCases.repeatLastTerminal()).resolves.toEqual({
      handled: true,
      message: 'Repeated preset builtin.git.status.'
    });
    expect(launcher.presetIds).toEqual(['builtin.git.status']);
  });

  it('adds favorites through the favorite picker', async () => {
    const registry = createBuiltinPresetRegistry();
    const favorites = new StaticFavoriteService();
    const api = new SelectingQuickPickApi(0);
    const useCases = new QuickPickCommandUseCases(
      new PresetPicker(
        registry,
        new StaticConfigService(),
        new StaticRecentService([]),
        favorites,
        api
      ),
      new RecordingLogger(),
      new RecordingTerminalLauncher(),
      registry,
      new StaticRecentService([]),
      favorites,
      new RecordingPresetTransferService(),
      new RecordingSettingsService()
    );

    const result = await useCases.manageFavorites();

    expect(result.message).toContain('Added');
    expect(favorites.getFavoritePresetIds()).toEqual([api.shownFavoriteItems[0]?.presetId]);
  });

  it('reorders favorites through the favorite picker', async () => {
    const registry = createBuiltinPresetRegistry();
    const favorites = new StaticFavoriteService(['builtin.git.status', 'builtin.docker']);
    const api = new SelectingQuickPickApi(undefined, 4);
    const useCases = new QuickPickCommandUseCases(
      new PresetPicker(
        registry,
        new StaticConfigService(),
        new StaticRecentService([]),
        favorites,
        api
      ),
      new RecordingLogger(),
      new RecordingTerminalLauncher(),
      registry,
      new StaticRecentService([]),
      favorites,
      new RecordingPresetTransferService(),
      new RecordingSettingsService()
    );

    const result = await useCases.manageFavorites();

    expect(result.message).toContain('up');
    expect(favorites.getFavoritePresetIds()).toEqual(['builtin.docker', 'builtin.git.status']);
  });

  it('imports, exports, opens settings, and validates presets through injected services', async () => {
    const registry = createBuiltinPresetRegistry();
    const transfer = new RecordingPresetTransferService();
    const settings = new RecordingSettingsService();
    const useCases = new QuickPickCommandUseCases(
      new PresetPicker(
        registry,
        new StaticConfigService(),
        new StaticRecentService([]),
        new StaticFavoriteService(),
        new SelectingQuickPickApi(undefined)
      ),
      new RecordingLogger(),
      new RecordingTerminalLauncher(),
      registry,
      new StaticRecentService([]),
      new StaticFavoriteService(),
      transfer,
      settings
    );

    await expect(useCases.importPresets()).resolves.toEqual({
      handled: true,
      message: 'Imported presets.'
    });
    await expect(useCases.exportPresets()).resolves.toEqual({
      handled: true,
      message: 'Exported presets.'
    });
    await expect(useCases.openSettings()).resolves.toEqual({
      handled: true,
      message: 'Opened Termify settings.'
    });
    await expect(useCases.validatePresets()).resolves.toEqual({
      handled: true,
      message: 'Validated 25 presets across 9 categories.'
    });
    expect(transfer.exportedPresetCount).toBe(25);
    expect(settings.opened).toBe(true);
  });
});
