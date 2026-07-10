import type { SerializedTermifyConfiguration, TermifyConfiguration } from './configurationModel';

export interface UnknownSerializedConfiguration {
  readonly schemaVersion?: unknown;
  readonly configuration?: unknown;
}

export function serializeConfiguration(
  configuration: TermifyConfiguration
): SerializedTermifyConfiguration {
  return {
    schemaVersion: 1,
    configuration
  };
}

export function isSerializedConfiguration(
  value: UnknownSerializedConfiguration
): value is SerializedTermifyConfiguration {
  return value.schemaVersion === 1 && typeof value.configuration === 'object';
}
