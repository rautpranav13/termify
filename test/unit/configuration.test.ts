import { describe, expect, it } from 'vitest';

import {
  DEFAULT_TERMIFY_CONFIGURATION,
  TermifyConfigurationService,
  isSerializedConfiguration,
  parseTermifyConfiguration,
  serializeConfiguration,
  type ConfigurationReader,
  type RawTermifyConfiguration
} from '../../src/infrastructure/configuration';

class MutableConfigurationReader implements ConfigurationReader {
  public constructor(private value: RawTermifyConfiguration) {}

  public read(): RawTermifyConfiguration {
    return this.value;
  }

  public update(value: RawTermifyConfiguration): void {
    this.value = value;
  }
}

describe('configuration parsing', () => {
  it('uses documented defaults when settings are missing', () => {
    const parsed = parseTermifyConfiguration({});

    expect(parsed.configuration).toEqual(DEFAULT_TERMIFY_CONFIGURATION);
    expect(parsed.validation).toEqual({ valid: true, issues: [] });
  });

  it('accepts valid user configuration values', () => {
    const parsed = parseTermifyConfiguration({
      enabled: false,
      iconMode: 'codicon',
      startupCommandPolicy: 'never',
      defaultTerminalLocation: 'editor',
      showRecent: false,
      workspacePresetsEnabled: false,
      projectPresetFiles: ['termify.json']
    });

    expect(parsed.validation.valid).toBe(true);
    expect(parsed.configuration).toEqual({
      enabled: false,
      iconMode: 'codicon',
      startupCommandPolicy: 'never',
      defaultTerminalLocation: 'editor',
      showRecent: false,
      workspacePresetsEnabled: false,
      projectPresetFiles: ['termify.json']
    });
  });

  it('falls back to safe defaults for invalid values and reports errors', () => {
    const parsed = parseTermifyConfiguration({
      enabled: 'yes',
      iconMode: 'fullColor',
      startupCommandPolicy: 'unsafe',
      defaultTerminalLocation: 'floating',
      showRecent: 'sometimes',
      workspacePresetsEnabled: 1,
      projectPresetFiles: [1]
    });

    expect(parsed.configuration).toEqual(DEFAULT_TERMIFY_CONFIGURATION);
    expect(parsed.validation.valid).toBe(false);
    expect(parsed.validation.issues.filter((issue) => issue.severity === 'error')).toHaveLength(7);
  });

  it('ignores empty project preset paths with a warning', () => {
    const parsed = parseTermifyConfiguration({
      projectPresetFiles: ['.vscode/termify.presets.json', ' ', 'team.termify.json']
    });

    expect(parsed.validation.valid).toBe(true);
    expect(parsed.validation.issues).toEqual([
      {
        path: 'termify.projectPresetFiles',
        message: 'Empty project preset file paths were ignored.',
        severity: 'warning'
      }
    ]);
    expect(parsed.configuration.projectPresetFiles).toEqual([
      '.vscode/termify.presets.json',
      'team.termify.json'
    ]);
  });
});

describe('configuration service', () => {
  it('loads snapshots and notifies listeners on reload', () => {
    const reader = new MutableConfigurationReader({ iconMode: 'auto' });
    const service = new TermifyConfigurationService(reader);
    const observed: string[] = [];

    const subscription = service.onDidChange((configuration) => {
      observed.push(configuration.iconMode);
    });

    reader.update({ iconMode: 'none' });
    const next = service.reload();

    expect(next.iconMode).toBe('none');
    expect(service.getSnapshot().iconMode).toBe('none');
    expect(observed).toEqual(['none']);

    subscription.dispose();
    reader.update({ iconMode: 'codicon' });
    service.reload();

    expect(observed).toEqual(['none']);
  });

  it('clears listeners after disposal', () => {
    const reader = new MutableConfigurationReader({});
    const service = new TermifyConfigurationService(reader);
    const observed: string[] = [];

    service.onDidChange((configuration) => observed.push(configuration.iconMode));
    service.dispose();
    reader.update({ iconMode: 'none' });
    service.reload();

    expect(observed).toEqual([]);
  });
});

describe('configuration serialization', () => {
  it('serializes current configuration with a schema version', () => {
    const serialized = serializeConfiguration(DEFAULT_TERMIFY_CONFIGURATION);

    expect(serialized).toEqual({
      schemaVersion: 1,
      configuration: DEFAULT_TERMIFY_CONFIGURATION
    });
    expect(isSerializedConfiguration(serialized)).toBe(true);
    expect(isSerializedConfiguration({ schemaVersion: 2, configuration: {} })).toBe(false);
  });
});
