import type { ConfigService } from '../../application';
import type { DisposableLike } from '../vscode';
import {
  ConfigurationChangeEmitter,
  type ConfigurationChangeListener
} from './configurationEvents';
import type { RawTermifyConfiguration, TermifyConfiguration } from './configurationModel';
import { parseTermifyConfiguration, type ParsedConfiguration } from './configurationValidation';

export interface ConfigurationReader {
  read(): RawTermifyConfiguration;
}

export class TermifyConfigurationService
  implements ConfigService<TermifyConfiguration>, DisposableLike
{
  private readonly changeEmitter = new ConfigurationChangeEmitter<TermifyConfiguration>();
  private snapshot: ParsedConfiguration;

  public constructor(private readonly reader: ConfigurationReader) {
    this.snapshot = parseTermifyConfiguration(this.reader.read());
  }

  public getSnapshot(): TermifyConfiguration {
    return this.snapshot.configuration;
  }

  public getValidation(): ParsedConfiguration['validation'] {
    return this.snapshot.validation;
  }

  public onDidChange(listener: ConfigurationChangeListener<TermifyConfiguration>): DisposableLike {
    return this.changeEmitter.event(listener);
  }

  public reload(): TermifyConfiguration {
    const next = parseTermifyConfiguration(this.reader.read());
    this.snapshot = next;
    this.changeEmitter.fire(next.configuration);
    return next.configuration;
  }

  public dispose(): void {
    this.changeEmitter.dispose();
  }
}
