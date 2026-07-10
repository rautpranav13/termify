import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

import { FontAssetType, OtherAssetType, generateFonts } from 'fantasticon';
import { format, resolveConfig } from 'prettier';

const configPath = 'scripts/icons/termify-icons.json';
const rawDir = 'assets/icons/raw/devicon';
const selectedDir = 'assets/icons/generated/source-svg';
const generatedDir = 'assets/icons/generated';
const packagePath = 'package.json';

function asObject(value, label) {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new Error(`Expected ${label} to be an object.`);
  }
  return value;
}

function asString(value, label) {
  if (typeof value !== 'string' || value.length === 0) {
    throw new Error(`Expected ${label} to be a non-empty string.`);
  }
  return value;
}

function asNumber(value, label) {
  if (!Number.isInteger(value)) {
    throw new Error(`Expected ${label} to be an integer.`);
  }
  return value;
}

function readIconConfig(value) {
  const object = asObject(value, 'icon entry');
  return {
    id: asString(object.id, 'icon.id'),
    devicon: asString(object.devicon, 'icon.devicon'),
    variant: asString(object.variant, 'icon.variant'),
    codepoint: asNumber(object.codepoint, 'icon.codepoint')
  };
}

async function readConfig() {
  const parsed = JSON.parse(await readFile(configPath, 'utf8'));
  const object = asObject(parsed, 'icon config');
  const iconsValue = object.icons;
  if (!Array.isArray(iconsValue)) {
    throw new Error('Expected icon config icons to be an array.');
  }

  return {
    deviconVersion: asString(object.deviconVersion, 'deviconVersion'),
    deviconRef: asString(object.deviconRef, 'deviconRef'),
    fontName: asString(object.fontName, 'fontName'),
    fontPath: asString(object.fontPath, 'fontPath'),
    icons: iconsValue.map(readIconConfig)
  };
}

async function fetchText(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch ${url}: ${response.status} ${response.statusText}`);
  }
  return response.text();
}

function deviconRawUrl(ref, icon) {
  return `https://raw.githubusercontent.com/devicons/devicon/${ref}/icons/${icon.devicon}/${icon.devicon}-${icon.variant}.svg`;
}

function normalizeSvg(svg) {
  return svg
    .replace(/<\?xml[^>]*>/u, '')
    .replace(/<!DOCTYPE[^>]*>/u, '')
    .replace(/\sfill="#[^"]*"/giu, '')
    .replace(/\sstyle="[^"]*"/giu, '')
    .trim();
}

function productIconContribution(config) {
  return Object.fromEntries(
    config.icons.map((icon) => [
      icon.id,
      {
        description: `Termify ${icon.devicon} icon`,
        default: {
          fontPath: config.fontPath,
          fontCharacter: `\\${icon.codepoint.toString(16).toUpperCase()}`
        }
      }
    ])
  );
}

async function updatePackageJson(config) {
  const packageJson = JSON.parse(await readFile(packagePath, 'utf8'));
  const packageObject = asObject(packageJson, 'package.json');
  const contributes = asObject(packageObject.contributes, 'package.json contributes');
  contributes.icons = productIconContribution(config);
  await writeFile(packagePath, `${JSON.stringify(packageObject, null, 2)}\n`);
}

async function writeManifest(config, codepoints) {
  const manifest = {
    generatedAt: 'deterministic',
    deviconVersion: config.deviconVersion,
    fontName: config.fontName,
    fontPath: config.fontPath,
    icons: config.icons.map((icon) => ({
      id: icon.id,
      devicon: icon.devicon,
      variant: icon.variant,
      codepoint: icon.codepoint,
      fontCharacter: `\\${icon.codepoint.toString(16).toUpperCase()}`
    }))
  };

  await writeFile(
    join(generatedDir, 'icon-manifest.json'),
    `${JSON.stringify(manifest, null, 2)}\n`
  );
  await writeFile(
    join(generatedDir, 'codepoints.json'),
    `${JSON.stringify(codepoints, null, 2)}\n`
  );
  const generatedSource = [
    'export interface GeneratedIconManifestEntry {',
    '  readonly id: string;',
    '  readonly devicon: string;',
    '  readonly variant: string;',
    '  readonly codepoint: number;',
    '  readonly fontCharacter: string;',
    '}',
    '',
    `export const GENERATED_ICON_FONT_PATH = '${config.fontPath}' as const;`,
    `export const GENERATED_ICON_MANIFEST = ${JSON.stringify(manifest.icons, null, 2)} as const satisfies readonly GeneratedIconManifestEntry[];`,
    ''
  ].join('\n');

  const generatedPath = 'src/generated/iconManifest.generated.ts';
  const prettierConfig = (await resolveConfig(generatedPath)) ?? {};
  await writeFile(
    generatedPath,
    await format(generatedSource, { ...prettierConfig, parser: 'typescript' })
  );
}

async function main() {
  const config = await readConfig();
  await rm(selectedDir, { recursive: true, force: true });
  await mkdir(rawDir, { recursive: true });
  await mkdir(selectedDir, { recursive: true });
  await mkdir(generatedDir, { recursive: true });
  await mkdir(dirname('src/generated/iconManifest.generated.ts'), { recursive: true });

  const codepoints = {};
  for (const icon of config.icons) {
    const url = deviconRawUrl(config.deviconRef, icon);
    const svg = normalizeSvg(await fetchText(url));
    const rawPath = join(rawDir, `${icon.devicon}-${icon.variant}.svg`);
    const selectedPath = join(selectedDir, `${icon.id}.svg`);
    await writeFile(rawPath, `${svg}\n`);
    await writeFile(selectedPath, `${svg}\n`);
    codepoints[icon.id] = icon.codepoint;
  }

  await generateFonts({
    inputDir: selectedDir,
    outputDir: generatedDir,
    name: config.fontName,
    fontTypes: [FontAssetType.WOFF],
    assetTypes: [OtherAssetType.JSON],
    codepoints,
    formatOptions: { json: { indent: 2 } },
    normalize: true,
    fontHeight: 512
  });

  await writeManifest(config, codepoints);
  await updatePackageJson(config);
}

await main();
