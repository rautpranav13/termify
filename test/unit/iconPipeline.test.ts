import { accessSync, statSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import packageJson from '../../package.json';
import presetCatalog from '../../presets/builtin/core.json';
import {
  GENERATED_ICON_FONT_PATH,
  GENERATED_ICON_MANIFEST
} from '../../src/generated/iconManifest.generated';

describe('generated icon pipeline artifacts', () => {
  it('generates a non-empty WOFF font', () => {
    const fontPath = GENERATED_ICON_FONT_PATH.replace('./', '');

    accessSync(fontPath);
    expect(statSync(fontPath).size).toBeGreaterThan(0);
  });

  it('registers every generated icon in package contributions', () => {
    const contributions = packageJson.contributes.icons;

    for (const icon of GENERATED_ICON_MANIFEST) {
      expect(contributions[icon.id]).toEqual({
        description: `Termify ${icon.devicon} icon`,
        default: {
          fontPath: GENERATED_ICON_FONT_PATH,
          fontCharacter: icon.fontCharacter
        }
      });
      expect(icon.fontCharacter).toMatch(/^\\E[0-9A-F]{3}$/u);
    }
  });

  it('covers every Devicon-backed built-in preset icon', () => {
    const generatedIds = new Set<string>(GENERATED_ICON_MANIFEST.map((icon) => icon.id));

    const missing = presetCatalog.presets
      .filter((preset) => preset.icon.kind === 'devicon')
      .map((preset) => preset.icon.id)
      .filter((iconId) => !generatedIds.has(iconId));

    expect(missing).toEqual([]);
  });

  it('keeps generated source SVGs available for inspection', () => {
    for (const icon of GENERATED_ICON_MANIFEST) {
      accessSync(`assets/icons/generated/source-svg/${icon.id}.svg`);
      accessSync(`assets/icons/raw/devicon/${icon.devicon}-${icon.variant}.svg`);
    }
  });
});
