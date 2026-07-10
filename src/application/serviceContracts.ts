import type { IconRegistry } from '../domain/icon';
import type { PresetRegistry, PresetRegistrySnapshot } from '../domain/preset';
import type { TrustService } from '../domain/trust';

export interface Logger {
  info(message: string): void;
  warn(message: string): void;
  error(message: string, error?: unknown): void;
}

export interface TelemetryService {
  recordEvent(name: string, properties?: Readonly<Record<string, string>>): void;
}

export interface RecentService {
  getRecentPresetIds(): readonly string[];
  addRecentPresetId(presetId: string): void;
}

export interface FavoriteService {
  getFavoritePresetIds(): readonly string[];
  toggleFavoritePresetId(presetId: string): boolean;
  moveFavoritePresetId(presetId: string, direction: 'up' | 'down'): boolean;
}

export interface SettingsService {
  openTermifySettings(): Promise<void>;
}

export interface PresetTransferService {
  importPresets(): Promise<string>;
  exportPresets(snapshot: PresetRegistrySnapshot): Promise<string>;
}

export interface ConfigService<TConfig> {
  getSnapshot(): TConfig;
}

export interface ServiceContainer<TConfig> {
  readonly configService: ConfigService<TConfig>;
  readonly iconRegistry: IconRegistry;
  readonly logger: Logger;
  readonly presetRegistry: PresetRegistry;
  readonly recentService: RecentService;
  readonly favoriteService: FavoriteService;
  readonly presetTransferService: PresetTransferService;
  readonly settingsService: SettingsService;
  readonly telemetryService: TelemetryService;
  readonly trustService: TrustService;
}
