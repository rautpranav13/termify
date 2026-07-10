import { rm } from 'node:fs/promises';

await Promise.all([
  rm('dist', { recursive: true, force: true }),
  rm('dist-types', { recursive: true, force: true }),
  rm('coverage', { recursive: true, force: true }),
  rm('.vscode-test', { recursive: true, force: true }),
  rm('.vscode-test-web', { recursive: true, force: true })
]);
