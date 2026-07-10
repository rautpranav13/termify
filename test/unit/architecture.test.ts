import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';

import { describe, expect, it } from 'vitest';

import { TERMIFY_COMMAND_IDS } from '../../src/domain/command';
import { DisposableStore, type DisposableLike } from '../../src/infrastructure/vscode';

interface PackageJsonCommand {
  readonly command: string;
}

interface PackageJsonShape {
  readonly contributes?: {
    readonly commands?: readonly PackageJsonCommand[];
  };
}

function readPackageJson(): PackageJsonShape {
  return JSON.parse(readFileSync('package.json', 'utf8')) as PackageJsonShape;
}

function listTypeScriptFiles(directory: string): readonly string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);

    if (entry.isDirectory()) {
      return [...listTypeScriptFiles(path)];
    }

    return entry.isFile() && entry.name.endsWith('.ts') ? [path] : [];
  });
}

describe('architecture contracts', () => {
  it('keeps package command contributions aligned with domain command IDs', () => {
    const packageJson = readPackageJson();
    const contributedCommands =
      packageJson.contributes?.commands?.map((entry) => entry.command) ?? [];

    expect(contributedCommands).toEqual([...TERMIFY_COMMAND_IDS]);
  });

  it('keeps domain code independent from the VS Code API', () => {
    const domainFiles = listTypeScriptFiles('src/domain');
    const offenders = domainFiles.filter((file) => {
      const source = readFileSync(file, 'utf8');
      return /from ['"]vscode['"]|require\\(['"]vscode['"]\\)/u.test(source);
    });

    expect(offenders.map((file) => relative(process.cwd(), file))).toEqual([]);
  });

  it('disposes registered disposables in reverse order and only once', () => {
    const calls: string[] = [];
    const store = new DisposableStore();

    const first: DisposableLike = { dispose: () => calls.push('first') };
    const second: DisposableLike = { dispose: () => calls.push('second') };

    store.add(first);
    store.add(second);
    store.dispose();
    store.dispose();

    expect(calls).toEqual(['second', 'first']);
  });

  it('immediately disposes items added after the store is disposed', () => {
    const calls: string[] = [];
    const store = new DisposableStore();

    store.dispose();
    store.add({ dispose: () => calls.push('late') });

    expect(calls).toEqual(['late']);
  });
});
