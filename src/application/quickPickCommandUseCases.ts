import type { CommandExecutionResult, CommandUseCases } from './commandUseCases';
import type {
  FavoriteService,
  Logger,
  PresetTransferService,
  RecentService,
  SettingsService
} from './serviceContracts';
import { TermifyError } from './errors';
import type { PresetRegistry } from '../domain/preset';
import type { PresetPicker } from '../presentation/quickpick';

export interface TerminalLauncher {
  launchPreset(presetId: string): Promise<void>;
}

export class QuickPickCommandUseCases implements CommandUseCases {
  public constructor(
    private readonly picker: PresetPicker,
    private readonly logger: Logger,
    private readonly terminalLauncher: TerminalLauncher,
    private readonly presetRegistry: PresetRegistry,
    private readonly recentService: RecentService,
    private readonly favoriteService: FavoriteService,
    private readonly presetTransferService: PresetTransferService,
    private readonly settingsService: SettingsService
  ) {}

  public async newTerminal(): Promise<CommandExecutionResult> {
    const selected = await this.picker.pickPreset();
    if (selected === undefined) {
      return { handled: true, message: 'Termify terminal selection cancelled.' };
    }

    this.logger.info(`Selected preset ${selected.presetId}.`);
    await this.terminalLauncher.launchPreset(selected.presetId);
    this.recentService.addRecentPresetId(selected.presetId);
    return {
      handled: true,
      message: `Selected preset ${selected.label}.`
    };
  }

  public async newTerminalFromPreset(presetId: string): Promise<CommandExecutionResult> {
    await this.terminalLauncher.launchPreset(presetId);
    this.recentService.addRecentPresetId(presetId);
    return { handled: true, message: `Selected preset ${presetId}.` };
  }

  public async repeatLastTerminal(): Promise<CommandExecutionResult> {
    const [presetId] = this.recentService.getRecentPresetIds();
    if (presetId === undefined) {
      return { handled: true, message: 'No recent Termify terminal is available.' };
    }

    await this.terminalLauncher.launchPreset(presetId);
    this.recentService.addRecentPresetId(presetId);
    return { handled: true, message: `Repeated preset ${presetId}.` };
  }

  public async manageFavorites(): Promise<CommandExecutionResult> {
    const selected = await this.picker.pickFavoriteAction();
    if (selected === undefined) {
      return { handled: true, message: 'Termify favorite selection cancelled.' };
    }

    switch (selected.action) {
      case 'add':
        this.favoriteService.toggleFavoritePresetId(selected.presetId);
        return { handled: true, message: `Added ${selected.label} to Termify favorites.` };
      case 'remove':
        this.favoriteService.toggleFavoritePresetId(selected.presetId);
        return { handled: true, message: `Removed ${selected.label} from Termify favorites.` };
      case 'moveUp':
        return {
          handled: true,
          message: this.favoriteService.moveFavoritePresetId(selected.presetId, 'up')
            ? `Moved ${selected.label} up.`
            : `${selected.label} is already the first favorite.`
        };
      case 'moveDown':
        return {
          handled: true,
          message: this.favoriteService.moveFavoritePresetId(selected.presetId, 'down')
            ? `Moved ${selected.label} down.`
            : `${selected.label} is already the last favorite.`
        };
    }
  }

  public async importPresets(): Promise<CommandExecutionResult> {
    return { handled: true, message: await this.presetTransferService.importPresets() };
  }

  public async exportPresets(): Promise<CommandExecutionResult> {
    const snapshot = await this.presetRegistry.loadSnapshot();
    return { handled: true, message: await this.presetTransferService.exportPresets(snapshot) };
  }

  public async openSettings(): Promise<CommandExecutionResult> {
    await this.settingsService.openTermifySettings();
    return { handled: true, message: 'Opened Termify settings.' };
  }

  public async validatePresets(): Promise<CommandExecutionResult> {
    const snapshot = await this.presetRegistry.loadSnapshot();
    const presetIds = new Set<string>();
    for (const preset of snapshot.presets) {
      if (presetIds.has(preset.id)) {
        throw new TermifyError(
          'invalidPreset',
          `Duplicate preset ID after registry merge: ${preset.id}`
        );
      }
      presetIds.add(preset.id);
    }

    return {
      handled: true,
      message: `Validated ${String(snapshot.presets.length)} presets across ${String(snapshot.categories.length)} categories.`
    };
  }
}
