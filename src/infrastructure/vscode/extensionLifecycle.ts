import type { ExtensionContext } from 'vscode';

import { LazyCommandUseCases, QuickPickCommandUseCases, type Logger } from '../../application';
import { createBuiltinPresetRegistry } from '../../generated';
import { TermifyConfigurationService } from '../configuration';
import { VscodeConfigurationReader, VscodeConfigurationWatcher } from '../configuration/vscode';
import { InMemoryFavoriteService, InMemoryRecentService } from '../storage';
import { NoopTelemetryService } from '../telemetry';
import { CommandRouter, registerTermifyCommands } from '../../presentation/commands';
import { PresetPicker } from '../../presentation/quickpick';
import { VscodeQuickPickApi } from '../../presentation/quickpick/vscode';
import { DisposableStore } from './disposableStore';
import { VscodeCommandRegistrationApi } from './vscodeCommandRegistrationApi';
import { VscodeErrorHandler } from './vscodeErrorHandler';
import { VscodePresetTransferService } from './vscodePresetTransferService';
import { VscodePresetTerminalLauncher } from './vscodePresetTerminalLauncher';
import { VscodeSettingsService } from './vscodeSettingsService';

export class TermifyExtensionLifecycle {
  private readonly disposables = new DisposableStore();

  public constructor(
    private readonly context: ExtensionContext,
    private readonly logger: Logger
  ) {}

  public activate(): void {
    const configurationService = this.disposables.add(
      new TermifyConfigurationService(new VscodeConfigurationReader())
    );
    this.disposables.add(new VscodeConfigurationWatcher(configurationService));

    const lazyUseCases = new LazyCommandUseCases(() => {
      const presetRegistry = createBuiltinPresetRegistry();
      const recentService = new InMemoryRecentService();
      const favoriteService = new InMemoryFavoriteService();
      const picker = new PresetPicker(
        presetRegistry,
        configurationService,
        recentService,
        favoriteService,
        new VscodeQuickPickApi()
      );
      const terminalLauncher = new VscodePresetTerminalLauncher(
        presetRegistry,
        configurationService,
        this.logger
      );
      return new QuickPickCommandUseCases(
        picker,
        this.logger,
        terminalLauncher,
        presetRegistry,
        recentService,
        favoriteService,
        new VscodePresetTransferService(),
        new VscodeSettingsService()
      );
    });

    const router = new CommandRouter(
      lazyUseCases,
      this.logger,
      new NoopTelemetryService(),
      new VscodeErrorHandler(this.logger)
    );
    this.disposables.add(registerTermifyCommands(new VscodeCommandRegistrationApi(), router));
    this.context.subscriptions.push(this.disposables);
  }
}
