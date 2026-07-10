import {
  PRESET_ICON_KINDS,
  PRESET_VISIBILITY_VALUES,
  STARTUP_COMMAND_MODES,
  STARTUP_CONFIRMATION_POLICIES,
  SUPPORTED_OPERATING_SYSTEMS,
  WORKSPACE_COMMAND_POLICIES,
  type PresetCategory,
  type PresetColorRef,
  type PresetIconRef,
  type StartupCommandSpec,
  type TerminalLaunchSpec,
  type TerminalPreset,
  type TrustPolicy
} from '../model';
import type { ValidationIssue, ValidationResult } from '../validation';
import type { PresetCollection } from './presetCollection';

interface ValidationContext {
  readonly issues: ValidationIssue[];
}

export interface PresetCollectionValidationResult {
  readonly collection?: PresetCollection;
  readonly validation: ValidationResult;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readString(
  record: Record<string, unknown>,
  key: string,
  path: string,
  context: ValidationContext
): string {
  const value = record[key];
  if (typeof value === 'string' && value.trim().length > 0) {
    return value;
  }

  context.issues.push({
    path: `${path}.${key}`,
    message: 'Expected a non-empty string.',
    severity: 'error'
  });
  return '';
}

function readOptionalString(
  record: Record<string, unknown>,
  key: string,
  path: string,
  context: ValidationContext
): string | undefined {
  const value = record[key];
  if (value === undefined) {
    return undefined;
  }

  if (typeof value === 'string') {
    return value;
  }

  context.issues.push({ path: `${path}.${key}`, message: 'Expected a string.', severity: 'error' });
  return undefined;
}

function readNumber(
  record: Record<string, unknown>,
  key: string,
  path: string,
  context: ValidationContext
): number {
  const value = record[key];
  if (typeof value === 'number' && Number.isInteger(value)) {
    return value;
  }

  context.issues.push({
    path: `${path}.${key}`,
    message: 'Expected an integer.',
    severity: 'error'
  });
  return 0;
}

function readStringArray(
  record: Record<string, unknown>,
  key: string,
  path: string,
  context: ValidationContext
): readonly string[] | undefined {
  const value = record[key];
  if (value === undefined) {
    return undefined;
  }

  if (Array.isArray(value) && value.every((entry) => typeof entry === 'string')) {
    return value;
  }

  context.issues.push({
    path: `${path}.${key}`,
    message: 'Expected an array of strings.',
    severity: 'error'
  });
  return undefined;
}

function readStringMap(
  record: Record<string, unknown>,
  key: string,
  path: string,
  context: ValidationContext,
  allowNull: boolean
): Readonly<Record<string, string | null>> | undefined {
  const value = record[key];
  if (value === undefined) {
    return undefined;
  }

  if (!isRecord(value)) {
    context.issues.push({
      path: `${path}.${key}`,
      message: 'Expected an object.',
      severity: 'error'
    });
    return undefined;
  }

  const output: Record<string, string | null> = {};
  for (const [entryKey, entryValue] of Object.entries(value)) {
    if (typeof entryValue === 'string' || (allowNull && entryValue === null)) {
      output[entryKey] = entryValue;
    } else {
      context.issues.push({
        path: `${path}.${key}.${entryKey}`,
        message: allowNull ? 'Expected a string or null.' : 'Expected a string.',
        severity: 'error'
      });
    }
  }

  return output;
}

function readIcon(value: unknown, path: string, context: ValidationContext): PresetIconRef {
  if (!isRecord(value)) {
    context.issues.push({ path, message: 'Expected an icon object.', severity: 'error' });
    return { kind: 'codicon', id: 'terminal', fallback: 'terminal' };
  }

  const kindValue = value.kind;
  const kind = PRESET_ICON_KINDS.find((entry) => entry === kindValue) ?? 'codicon';
  if (kindValue !== kind) {
    context.issues.push({
      path: `${path}.kind`,
      message: 'Expected a known icon kind.',
      severity: 'error'
    });
  }

  return {
    kind,
    id: readString(value, 'id', path, context),
    fallback: readString(value, 'fallback', path, context)
  };
}

function readColor(value: unknown, path: string, context: ValidationContext): PresetColorRef {
  if (!isRecord(value)) {
    context.issues.push({ path, message: 'Expected a color object.', severity: 'error' });
    return { id: 'termify.color.default' };
  }

  return { id: readString(value, 'id', path, context) };
}

function readTerminal(
  value: unknown,
  path: string,
  context: ValidationContext
): TerminalLaunchSpec {
  if (!isRecord(value)) {
    context.issues.push({ path, message: 'Expected a terminal object.', severity: 'error' });
    return { name: 'Terminal' };
  }

  const terminal: TerminalLaunchSpec = {
    name: readString(value, 'name', path, context)
  };
  const cwd = readOptionalString(value, 'cwd', path, context);
  const shellPath = readOptionalString(value, 'shellPath', path, context);
  const shellArgs = readStringArray(value, 'shellArgs', path, context);

  return {
    ...terminal,
    ...(cwd === undefined ? {} : { cwd }),
    ...(shellPath === undefined ? {} : { shellPath }),
    ...(shellArgs === undefined ? {} : { shellArgs }),
    ...(typeof value.isTransient === 'boolean' ? { isTransient: value.isTransient } : {}),
    ...(typeof value.hideFromUser === 'boolean' ? { hideFromUser: value.hideFromUser } : {})
  };
}

function readTrust(
  value: unknown,
  path: string,
  context: ValidationContext
): TrustPolicy | undefined {
  if (value === undefined) {
    return undefined;
  }

  if (!isRecord(value)) {
    context.issues.push({ path, message: 'Expected a trust object.', severity: 'error' });
    return undefined;
  }

  const policy = WORKSPACE_COMMAND_POLICIES.find((entry) => entry === value.workspaceCommandPolicy);
  if (policy === undefined) {
    context.issues.push({
      path: `${path}.workspaceCommandPolicy`,
      message: 'Expected a known workspace command policy.',
      severity: 'error'
    });
    return undefined;
  }

  return { workspaceCommandPolicy: policy };
}

function readStartup(
  value: unknown,
  path: string,
  context: ValidationContext
): StartupCommandSpec | undefined {
  if (value === undefined) {
    return undefined;
  }

  if (!isRecord(value)) {
    context.issues.push({ path, message: 'Expected a startup command object.', severity: 'error' });
    return undefined;
  }

  const mode = STARTUP_COMMAND_MODES.find((entry) => entry === value.mode);
  if (mode === undefined) {
    context.issues.push({
      path: `${path}.mode`,
      message: 'Expected a known startup mode.',
      severity: 'error'
    });
    return undefined;
  }

  const confirmValue = value.confirm;
  const confirm =
    confirmValue === undefined
      ? undefined
      : STARTUP_CONFIRMATION_POLICIES.find((entry) => entry === confirmValue);
  if (confirmValue !== undefined && confirm === undefined) {
    context.issues.push({
      path: `${path}.confirm`,
      message: 'Expected a known confirmation policy.',
      severity: 'error'
    });
  }

  const args = readStringArray(value, 'args', path, context);
  const commandLine = readOptionalString(value, 'commandLine', path, context);
  const executable = readOptionalString(value, 'executable', path, context);
  const startup: StartupCommandSpec = {
    mode,
    ...(commandLine === undefined ? {} : { commandLine }),
    ...(executable === undefined ? {} : { executable }),
    ...(args === undefined ? {} : { args }),
    ...(confirm === undefined ? {} : { confirm })
  };

  const osValue = value.os;
  if (osValue !== undefined) {
    if (isRecord(osValue)) {
      for (const osKey of Object.keys(osValue)) {
        if (
          !SUPPORTED_OPERATING_SYSTEMS.includes(
            osKey as (typeof SUPPORTED_OPERATING_SYSTEMS)[number]
          )
        ) {
          context.issues.push({
            path: `${path}.os.${osKey}`,
            message: 'Expected a supported operating system key.',
            severity: 'error'
          });
        }
      }
    } else {
      context.issues.push({
        path: `${path}.os`,
        message: 'Expected an object.',
        severity: 'error'
      });
    }
  }

  const shellValue = value.shell;
  if (shellValue !== undefined && !isRecord(shellValue)) {
    context.issues.push({
      path: `${path}.shell`,
      message: 'Expected an object.',
      severity: 'error'
    });
  }

  return startup;
}

function readCategory(
  value: unknown,
  path: string,
  context: ValidationContext
): PresetCategory | undefined {
  if (!isRecord(value)) {
    context.issues.push({ path, message: 'Expected a category object.', severity: 'error' });
    return undefined;
  }

  const description = readOptionalString(value, 'description', path, context);
  return {
    id: readString(value, 'id', path, context),
    label: readString(value, 'label', path, context),
    ...(description === undefined ? {} : { description }),
    icon: readIcon(value.icon, `${path}.icon`, context),
    sortOrder: readNumber(value, 'sortOrder', path, context)
  };
}

function readPreset(
  value: unknown,
  path: string,
  context: ValidationContext
): TerminalPreset | undefined {
  if (!isRecord(value)) {
    context.issues.push({ path, message: 'Expected a preset object.', severity: 'error' });
    return undefined;
  }

  const visibilityValue = value.visibility;
  const visibility =
    visibilityValue === undefined
      ? undefined
      : PRESET_VISIBILITY_VALUES.find((entry) => entry === visibilityValue);
  if (visibilityValue !== undefined && visibility === undefined) {
    context.issues.push({
      path: `${path}.visibility`,
      message: 'Expected a known visibility.',
      severity: 'error'
    });
  }

  const description = readOptionalString(value, 'description', path, context);
  const detail = readOptionalString(value, 'detail', path, context);
  const groupIds = readStringArray(value, 'groupIds', path, context);
  const aliases = readStringArray(value, 'aliases', path, context);
  const tags = readStringArray(value, 'tags', path, context);
  const startup = readStartup(value.startup, `${path}.startup`, context);
  const env = readStringMap(value, 'env', path, context, true);
  const variables = readStringMap(value, 'variables', path, context, false);
  const trust = readTrust(value.trust, `${path}.trust`, context);

  return {
    id: readString(value, 'id', path, context),
    version: readNumber(value, 'version', path, context),
    label: readString(value, 'label', path, context),
    ...(description === undefined ? {} : { description }),
    ...(detail === undefined ? {} : { detail }),
    categoryId: readString(value, 'categoryId', path, context),
    ...(groupIds === undefined ? {} : { groupIds }),
    ...(aliases === undefined ? {} : { aliases }),
    ...(tags === undefined ? {} : { tags }),
    icon: readIcon(value.icon, `${path}.icon`, context),
    color: readColor(value.color, `${path}.color`, context),
    terminal: readTerminal(value.terminal, `${path}.terminal`, context),
    ...(startup === undefined ? {} : { startup }),
    ...(env === undefined ? {} : { env }),
    ...(variables === undefined
      ? {}
      : { variables: variables as Readonly<Record<string, string>> }),
    ...(visibility === undefined ? {} : { visibility }),
    ...(trust === undefined ? {} : { trust })
  };
}

export function validatePresetCollection(value: unknown): PresetCollectionValidationResult {
  const context: ValidationContext = { issues: [] };

  if (!isRecord(value)) {
    return {
      validation: {
        valid: false,
        issues: [{ path: '$', message: 'Expected a preset collection object.', severity: 'error' }]
      }
    };
  }

  if (value.schemaVersion !== 1) {
    context.issues.push({
      path: '$.schemaVersion',
      message: 'Expected schema version 1.',
      severity: 'error'
    });
  }

  const categories = Array.isArray(value.categories)
    ? value.categories.flatMap((entry, index) => {
        const category = readCategory(entry, `$.categories[${String(index)}]`, context);
        return category === undefined ? [] : [category];
      })
    : [];
  if (!Array.isArray(value.categories)) {
    context.issues.push({ path: '$.categories', message: 'Expected an array.', severity: 'error' });
  }

  const presets = Array.isArray(value.presets)
    ? value.presets.flatMap((entry, index) => {
        const preset = readPreset(entry, `$.presets[${String(index)}]`, context);
        return preset === undefined ? [] : [preset];
      })
    : [];
  if (!Array.isArray(value.presets)) {
    context.issues.push({ path: '$.presets', message: 'Expected an array.', severity: 'error' });
  }

  if (categories.length > 0) {
    const categoryIds = new Set(categories.map((category) => category.id));
    for (const preset of presets) {
      if (!categoryIds.has(preset.categoryId)) {
        context.issues.push({
          path: `$.presets.${preset.id}.categoryId`,
          message: `Unknown category: ${preset.categoryId}.`,
          severity: 'error'
        });
      }
    }
  }

  return {
    collection: {
      schemaVersion: 1,
      categories,
      presets
    },
    validation: {
      valid: !context.issues.some((issue) => issue.severity === 'error'),
      issues: context.issues
    }
  };
}
