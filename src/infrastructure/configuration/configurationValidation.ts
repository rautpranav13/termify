import type { ValidationIssue, ValidationResult } from '../../domain/validation';
import { CONFIGURATION_KEYS } from './configurationKeys';
import {
  DEFAULT_TERMINAL_LOCATIONS,
  ICON_MODES,
  STARTUP_COMMAND_POLICIES,
  type DefaultTerminalLocation,
  type IconMode,
  type RawTermifyConfiguration,
  type StartupCommandPolicy,
  type TermifyConfiguration
} from './configurationModel';
import { DEFAULT_TERMIFY_CONFIGURATION } from './configurationDefaults';

function isStringArray(value: unknown): value is readonly string[] {
  return Array.isArray(value) && value.every((entry) => typeof entry === 'string');
}

function parseBoolean(
  value: unknown,
  fallback: boolean,
  path: string,
  issues: ValidationIssue[]
): boolean {
  if (value === undefined) {
    return fallback;
  }

  if (typeof value === 'boolean') {
    return value;
  }

  issues.push({ path, message: 'Expected a boolean value.', severity: 'error' });
  return fallback;
}

function parseEnum<TValue extends string>(
  value: unknown,
  allowed: readonly TValue[],
  fallback: TValue,
  path: string,
  issues: ValidationIssue[]
): TValue {
  if (value === undefined) {
    return fallback;
  }

  if (typeof value === 'string' && allowed.includes(value as TValue)) {
    return value as TValue;
  }

  issues.push({
    path,
    message: `Expected one of: ${allowed.join(', ')}.`,
    severity: 'error'
  });
  return fallback;
}

function parseProjectPresetFiles(value: unknown, issues: ValidationIssue[]): readonly string[] {
  if (value === undefined) {
    return DEFAULT_TERMIFY_CONFIGURATION.projectPresetFiles;
  }

  if (!isStringArray(value)) {
    issues.push({
      path: CONFIGURATION_KEYS.projectPresetFiles,
      message: 'Expected an array of strings.',
      severity: 'error'
    });
    return DEFAULT_TERMIFY_CONFIGURATION.projectPresetFiles;
  }

  const normalized = value.map((entry) => entry.trim()).filter((entry) => entry.length > 0);

  if (normalized.length !== value.length) {
    issues.push({
      path: CONFIGURATION_KEYS.projectPresetFiles,
      message: 'Empty project preset file paths were ignored.',
      severity: 'warning'
    });
  }

  return normalized.length > 0 ? normalized : DEFAULT_TERMIFY_CONFIGURATION.projectPresetFiles;
}

export interface ParsedConfiguration {
  readonly configuration: TermifyConfiguration;
  readonly validation: ValidationResult;
}

export function parseTermifyConfiguration(raw: RawTermifyConfiguration): ParsedConfiguration {
  const issues: ValidationIssue[] = [];
  const configuration: TermifyConfiguration = {
    enabled: parseBoolean(
      raw.enabled,
      DEFAULT_TERMIFY_CONFIGURATION.enabled,
      CONFIGURATION_KEYS.enabled,
      issues
    ),
    iconMode: parseEnum<IconMode>(
      raw.iconMode,
      ICON_MODES,
      DEFAULT_TERMIFY_CONFIGURATION.iconMode,
      CONFIGURATION_KEYS.iconMode,
      issues
    ),
    startupCommandPolicy: parseEnum<StartupCommandPolicy>(
      raw.startupCommandPolicy,
      STARTUP_COMMAND_POLICIES,
      DEFAULT_TERMIFY_CONFIGURATION.startupCommandPolicy,
      CONFIGURATION_KEYS.startupCommandPolicy,
      issues
    ),
    defaultTerminalLocation: parseEnum<DefaultTerminalLocation>(
      raw.defaultTerminalLocation,
      DEFAULT_TERMINAL_LOCATIONS,
      DEFAULT_TERMIFY_CONFIGURATION.defaultTerminalLocation,
      CONFIGURATION_KEYS.defaultTerminalLocation,
      issues
    ),
    showRecent: parseBoolean(
      raw.showRecent,
      DEFAULT_TERMIFY_CONFIGURATION.showRecent,
      CONFIGURATION_KEYS.showRecent,
      issues
    ),
    workspacePresetsEnabled: parseBoolean(
      raw.workspacePresetsEnabled,
      DEFAULT_TERMIFY_CONFIGURATION.workspacePresetsEnabled,
      CONFIGURATION_KEYS.workspacePresetsEnabled,
      issues
    ),
    projectPresetFiles: parseProjectPresetFiles(raw.projectPresetFiles, issues)
  };

  return {
    configuration,
    validation: {
      valid: !issues.some((issue) => issue.severity === 'error'),
      issues
    }
  };
}
