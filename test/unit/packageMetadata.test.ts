import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { DEFAULT_TERMIFY_CONFIGURATION } from '../../src/infrastructure/configuration';
import {
  createBuiltinPresetRegistry,
  GENERATED_ICON_FONT_PATH,
  GENERATED_ICON_MANIFEST
} from '../../src/generated';
import { COMMAND_METADATA } from '../../src/presentation/commands';

interface PackageCommandContribution {
  readonly command: string;
  readonly title: string;
  readonly category?: string;
}

interface PackageConfigurationContribution {
  readonly title: string;
  readonly properties: Readonly<Record<string, { readonly default?: unknown }>>;
}

interface PackageIconContribution {
  readonly description: string;
  readonly default: {
    readonly fontPath: string;
    readonly fontCharacter: string;
  };
}

interface PackageColorContribution {
  readonly id: string;
  readonly description: string;
  readonly defaults: {
    readonly dark: string;
    readonly light: string;
    readonly highContrast: string;
    readonly highContrastLight: string;
  };
}

interface TermifyPackageJson {
  readonly activationEvents: readonly string[];
  readonly extensionKind: readonly string[];
  readonly main: string;
  readonly browser: string;
  readonly contributes: {
    readonly commands: readonly PackageCommandContribution[];
    readonly configuration: PackageConfigurationContribution;
    readonly icons: Readonly<Record<string, PackageIconContribution>>;
    readonly colors: readonly PackageColorContribution[];
  };
}

function readPackageJson(): TermifyPackageJson {
  return JSON.parse(readFileSync('package.json', 'utf8')) as TermifyPackageJson;
}

describe('package contribution metadata', () => {
  it('keeps package command contributions synchronized with command metadata', () => {
    const packageJson = readPackageJson();

    expect(packageJson.contributes.commands).toEqual(
      COMMAND_METADATA.map((command) => ({
        command: command.id,
        title: command.title,
        category: 'Termify'
      }))
    );
  });

  it('activates only from contributed Termify commands', () => {
    const packageJson = readPackageJson();

    expect(packageJson.activationEvents).toEqual(
      COMMAND_METADATA.map((command) => `onCommand:${command.id}`)
    );
  });

  it('publishes configuration defaults that match the runtime defaults', () => {
    const properties = readPackageJson().contributes.configuration.properties;

    expect(properties['termify.enabled']?.default).toBe(DEFAULT_TERMIFY_CONFIGURATION.enabled);
    expect(properties['termify.iconMode']?.default).toBe(DEFAULT_TERMIFY_CONFIGURATION.iconMode);
    expect(properties['termify.startupCommandPolicy']?.default).toBe(
      DEFAULT_TERMIFY_CONFIGURATION.startupCommandPolicy
    );
    expect(properties['termify.defaultTerminalLocation']?.default).toBe(
      DEFAULT_TERMIFY_CONFIGURATION.defaultTerminalLocation
    );
    expect(properties['termify.showRecent']?.default).toBe(
      DEFAULT_TERMIFY_CONFIGURATION.showRecent
    );
    expect(properties['termify.workspacePresets.enabled']?.default).toBe(
      DEFAULT_TERMIFY_CONFIGURATION.workspacePresetsEnabled
    );
    expect(properties['termify.projectPresetFiles']?.default).toEqual(
      DEFAULT_TERMIFY_CONFIGURATION.projectPresetFiles
    );
  });

  it('keeps generated icon contributions synchronized with the generated manifest', () => {
    const icons = readPackageJson().contributes.icons;

    expect(Object.keys(icons)).toEqual(GENERATED_ICON_MANIFEST.map((icon) => icon.id));
    for (const icon of GENERATED_ICON_MANIFEST) {
      expect(icons[icon.id]).toEqual({
        description: `Termify ${icon.devicon} icon`,
        default: {
          fontPath: GENERATED_ICON_FONT_PATH,
          fontCharacter: icon.fontCharacter
        }
      });
    }
  });

  it('declares separate desktop and web extension entrypoints', () => {
    const packageJson = readPackageJson();

    expect(packageJson.main).toBe('./dist/extension.js');
    expect(packageJson.browser).toBe('./dist/web/extension.js');
  });

  it('uses only Marketplace-supported extensionKind values', () => {
    expect(readPackageJson().extensionKind).toEqual(['workspace']);
  });

  it('contributes every terminal color referenced by built-in presets', async () => {
    const packageJson = readPackageJson();
    const contributedColorIds = new Set(packageJson.contributes.colors.map((color) => color.id));
    const snapshot = await createBuiltinPresetRegistry().loadSnapshot();

    for (const preset of snapshot.presets) {
      expect(contributedColorIds.has(preset.color.id)).toBe(true);
    }
    expect(contributedColorIds.has('termify.color.default')).toBe(true);
    expect(
      packageJson.contributes.colors.every(
        (color) =>
          color.defaults.dark.startsWith('#') &&
          color.defaults.light.startsWith('#') &&
          color.defaults.highContrast.startsWith('#') &&
          color.defaults.highContrastLight.startsWith('#')
      )
    ).toBe(true);
  });
});
