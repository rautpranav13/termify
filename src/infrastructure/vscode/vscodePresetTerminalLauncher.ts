import {
  TerminalCreationError,
  UnknownPresetError,
  type ConfigService,
  type Logger,
  type TerminalLauncher
} from '../../application';
import type { PresetRegistry } from '../../domain/preset';
import type { TermifyConfiguration } from '../configuration';
import { TerminalFactory } from './terminalFactory';
import { createTerminalLaunchPlan } from './terminalLaunchPlan';
import { TerminalStartupExecutor } from './terminalStartupExecutor';

export class VscodePresetTerminalLauncher implements TerminalLauncher {
  public constructor(
    private readonly presetRegistry: PresetRegistry,
    private readonly configService: ConfigService<TermifyConfiguration>,
    private readonly logger: Logger,
    private readonly terminalFactory = new TerminalFactory(),
    private readonly startupExecutor = new TerminalStartupExecutor(logger)
  ) {}

  public async launchPreset(presetId: string): Promise<void> {
    const snapshot = await this.presetRegistry.loadSnapshot();
    const preset = snapshot.presets.find((entry) => entry.id === presetId);
    if (preset === undefined) {
      throw new UnknownPresetError(presetId);
    }

    try {
      const plan = createTerminalLaunchPlan(
        preset,
        this.configService.getSnapshot().defaultTerminalLocation
      );
      const created = this.terminalFactory.createTerminal(plan);
      this.startupExecutor.execute(created.terminal, created.startup);
      this.logger.info(`Created terminal for preset ${presetId}.`);
    } catch (error) {
      throw new TerminalCreationError(`Could not create terminal for preset ${presetId}.`, error);
    }
  }
}
