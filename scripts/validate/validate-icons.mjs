import { access, readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';

const manifestPath = 'assets/icons/generated/icon-manifest.json';
const codepointsPath = 'assets/icons/generated/codepoints.json';
const configPath = 'scripts/icons/termify-icons.json';
const packagePath = 'package.json';
const presetPath = 'presets/builtin/core.json';

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

async function readJson(path) {
  return JSON.parse(await readFile(path, 'utf8'));
}

function asObject(value, label) {
  assert(
    typeof value === 'object' && value !== null && !Array.isArray(value),
    `Expected ${label} object.`
  );
  return value;
}

async function main() {
  const manifest = asObject(await readJson(manifestPath), 'manifest');
  const config = asObject(await readJson(configPath), 'config');
  const codepoints = asObject(await readJson(codepointsPath), 'codepoints');
  const packageJson = asObject(await readJson(packagePath), 'package.json');
  const presets = asObject(await readJson(presetPath), 'presets');

  assert(Array.isArray(manifest.icons), 'Expected manifest icons array.');
  assert(Array.isArray(config.icons), 'Expected config icons array.');
  assert(Array.isArray(presets.presets), 'Expected preset array.');
  assert(manifest.icons.length === config.icons.length, 'Manifest and config icon counts differ.');

  const packageIcons = asObject(
    asObject(packageJson.contributes, 'contributes').icons,
    'contributes.icons'
  );
  const manifestIds = new Set();
  for (const icon of manifest.icons) {
    const entry = asObject(icon, 'manifest icon');
    const id = String(entry.id);
    manifestIds.add(id);
    assert(packageIcons[id] !== undefined, `Missing package contribution for ${id}.`);
    assert(codepoints[id] === entry.codepoint, `Codepoint mismatch for ${id}.`);
    const contribution = asObject(packageIcons[id], `package icon ${id}`);
    const defaults = asObject(contribution.default, `package icon ${id} default`);
    assert(defaults.fontPath === manifest.fontPath, `Font path mismatch for ${id}.`);
    assert(defaults.fontCharacter === entry.fontCharacter, `Font character mismatch for ${id}.`);
    assert(
      /^\\E[0-9A-F]{3}$/u.test(String(defaults.fontCharacter)),
      `Invalid font character for ${id}.`
    );
    await access(join('assets/icons/generated/source-svg', `${id}.svg`));
  }

  for (const preset of presets.presets) {
    const icon = asObject(asObject(preset, 'preset').icon, 'preset icon');
    if (icon.kind === 'devicon') {
      assert(
        manifestIds.has(String(icon.id)),
        `Preset references missing generated icon ${String(icon.id)}.`
      );
    }
  }

  const font = await stat('assets/icons/generated/termify-devicons.woff');
  assert(font.size > 0, 'Generated WOFF font is empty.');
}

await main();
